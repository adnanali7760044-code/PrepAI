// Checks each service in .env with one small real request and says what to fix.
// Run it from the project root:  npm run check
// To also send yourself a sample email:  npm run check -- you@gmail.com
// It never prints your keys.

require("dotenv").config({ quiet: true });

const mongoose = require("mongoose");
const { getAi } = require("../utils/gemini");
const { generateContent, toAiError, redact } = require("../utils/aiErrors");
const runner = require("../utils/codeRunner");
const mailer = require("../utils/mailer");
const { isValidEmail } = require("../utils/email");

let failures = 0;
const ok = (name, text) => console.log(`[ OK ]  ${name}: ${text}`);
const skip = (name, text) => console.log(`[ -- ]  ${name}: ${text}`);
function fail(name, text, detail) {
    failures += 1;
    console.log(`[FAIL]  ${name}: ${text}`);
    if (detail) console.log(`        Details: ${redact(detail)}`);
}

async function checkDatabase() {
    const url = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/prepai";
    try {
        await mongoose.connect(url, { serverSelectionTimeoutMS: 4000 });
        ok("Database", "connected to MongoDB.");
    } catch (error) {
        fail("Database", "can't reach MongoDB. Start the \"MongoDB Server\" service in Windows Services.", error.name);
    } finally {
        await mongoose.disconnect().catch(() => {});
    }
}

async function checkGemini() {
    if (!process.env.GEMINI_API_KEY) {
        return fail("Gemini AI", "GEMINI_API_KEY is empty in .env.");
    }
    try {
        let usedModel;
        const client = getAi();
        const watched = {
            models: {
                generateContent: (request) => {
                    usedModel = request.model;
                    return client.models.generateContent(request);
                },
            },
        };
        await generateContent(watched, { contents: "Reply with the single word: ready" });
        ok("Gemini AI", `answered using ${usedModel}.`);
    } catch (error) {
        const failure = toAiError(error);
        fail("Gemini AI", failure.message, `${failure.code}${failure.status ? `, HTTP ${failure.status}` : ""}. ${failure.detail}`);
    }
}

async function checkEmail() {
    const missing = mailer.getMissingEmailSettings();
    if (missing.length) {
        return fail("Email", `not set up, so nobody can sign up. Fill in ${missing.join(", ")} in .env.`);
    }
    try {
        await mailer.verifyEmailConnection();
        ok("Email", "the provider accepted the login.");
    } catch (error) {
        return fail("Email", mailer.explainEmailError(error), [error.code, mailer.getProviderReply(error)].filter(Boolean).join(". "));
    }

    const to = process.argv[2];
    if (!to) return undefined;
    if (!isValidEmail(to)) return fail("Email test", "that isn't a valid email address.");
    try {
        await mailer.sendVerificationCode({ to, name: "PrepAI tester", code: "123456" });
        ok("Email test", "a sample email with the fake code 123456 was sent. Check the inbox and the spam folder.");
    } catch (error) {
        fail("Email test", mailer.explainEmailError(error), [error.code, mailer.getProviderReply(error)].filter(Boolean).join(". "));
    }
}

async function checkCodeExecution() {
    if (!runner.isExecutionConfigured()) {
        return skip("Code execution", "not set up (JUDGE0_URL is empty). Run is disabled in the app.");
    }
    const name = `Code execution, ${runner.describeProvider()}`;
    const source = "print(int(input()) * 2)";
    try {
        const result = await runner.runCode({ language: "Python", source, stdin: "21" });
        if (result.statusId === 3 && result.stdout.trim() === "42") ok(`${name} (Run)`, "ran a Python program.");
        else fail(`${name} (Run)`, `unexpected result: ${result.status}.`, result.stderr || result.message);
    } catch (error) {
        fail(`${name} (Run)`, error.message, error.code);
    }
    try {
        const results = await runner.runBatch({ language: "Python", source, inputs: ["1", "2"] });
        if (results.map((item) => item.stdout.trim()).join() === "2,4") ok(`${name} (Submit)`, "judged two tests.");
        else fail(`${name} (Submit)`, `unexpected result: ${results.map((item) => item.status).join(", ")}.`);
    } catch (error) {
        fail(`${name} (Submit)`, error.message, error.code);
    }
}

function checkSettings() {
    const secret = (process.env.SESSION_SECRET || "").trim();
    if (!secret) fail("Login security", "SESSION_SECRET is empty in .env.");
    else if (secret.length < 32) fail("Login security", "SESSION_SECRET is too short. It protects logins and email codes. Use 32 or more random characters.");
    else ok("Login security", "SESSION_SECRET is set.");
}

async function main() {
    console.log("\nChecking PrepAI's services...\n");
    checkSettings();
    await checkDatabase();
    await checkEmail();
    await checkGemini();
    await checkCodeExecution();
    console.log(failures ? `\n${failures} check(s) failed. Fix them in .env, then run this again.\n` : "\nEverything that is set up works.\n");
    process.exit(failures ? 1 : 0);
}

main();
