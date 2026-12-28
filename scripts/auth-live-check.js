// Tests the whole login system on YOUR computer, against YOUR MongoDB:
//
//   npm run test:auth
//
// It starts a second copy of the backend with a temporary database (deleted at
// the end) and a small local mail server that catches the emails. Your real
// accounts aren't touched and no real email is sent.

require("dotenv").config({ quiet: true });

const net = require("node:net");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawn } = require("node:child_process");
const mongoose = require("mongoose");

const ROOT = path.join(__dirname, "..");
const results = { passed: 0, failed: 0 };
function check(name, condition, detail) {
    results[condition ? "passed" : "failed"] += 1;
    console.log(`${condition ? "PASS" : "FAIL"}  ${name}${condition || detail === undefined ? "" : `  -> ${JSON.stringify(detail)}`}`);
}

// ---------------------------------------------------------------- mail server
const inbox = [];
let refuseMail = false;

function startMailServer() {
    const server = net.createServer((socket) => {
        let data = null;
        let to = "";
        let buffer = "";
        const say = (line) => socket.write(`${line}\r\n`);
        socket.on("error", () => {});
        say("220 prepai-test");
        socket.on("data", (chunk) => {
            buffer += chunk.toString("utf8");
            let end;
            while ((end = buffer.indexOf("\r\n")) !== -1) {
                const line = buffer.slice(0, end);
                buffer = buffer.slice(end + 2);
                if (data !== null) {
                    if (line === ".") {
                        inbox.push({ to, raw: data.replace(/=\r\n/g, "") });
                        data = null;
                        say("250 saved");
                    } else data += `${line}\r\n`;
                } else if (/^EHLO/i.test(line)) socket.write("250-prepai-test\r\n250 AUTH PLAIN\r\n");
                else if (/^AUTH/i.test(line)) say(refuseMail ? "535 5.7.8 Bad credentials" : "235 ok");
                else if (/^RCPT/i.test(line)) { to = line.match(/<(.*)>/)[1]; say("250 ok"); }
                else if (/^DATA/i.test(line)) { data = ""; say("354 go on"); }
                else if (/^QUIT/i.test(line)) { say("221 bye"); socket.end(); }
                else say("250 ok");
            }
        });
    });
    return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server)));
}
const lastMail = (email) => inbox.filter((mail) => mail.to === email).at(-1);
const codeFor = (email) => lastMail(email)?.raw.match(/Your code: (\d{6})/)?.[1];
const wrongCode = (code) => String((Number(code) + 1) % 1_000_000).padStart(6, "0");

// ---------------------------------------------------------------- browser
let base;
function browser() {
    let cookie = "";
    const call = async (method, url, body) => {
        const response = await fetch(base + url, {
            method,
            redirect: "manual",
            headers: { "Content-Type": "application/json", Accept: "application/json", ...(cookie && { Cookie: cookie }) },
            body: body && JSON.stringify(body),
        });
        const set = response.headers.getSetCookie().find((value) => value.startsWith("connect.sid="));
        if (set) cookie = set.split(";")[0];
        const text = await response.text();
        let json = null;
        try { json = JSON.parse(text); } catch { /* not JSON */ }
        return { status: response.status, body: json, text, setCookie: set };
    };
    return { get: (url) => call("GET", url), post: (url, body = {}) => call("POST", url, body), del: (url) => call("DELETE", url), cookie: () => cookie };
}
const freePort = () => new Promise((resolve) => {
    const probe = net.createServer().listen(0, "127.0.0.1", () => { const { port } = probe.address(); probe.close(() => resolve(port)); });
});

const PASSWORD = "Placement2026";
const signUp = (email, extra = {}) => ({ name: "Test Student", email, password: PASSWORD, confirmPassword: PASSWORD, ...extra });

async function main() {
    const database = `prepai_authtest_${crypto.randomBytes(4).toString("hex")}`;
    const url = new URL(process.env.MONGO_URL || "mongodb://127.0.0.1:27017/prepai");
    url.pathname = `/${database}`;
    const mongoUrl = url.toString();

    await mongoose.connect(mongoUrl, { serverSelectionTimeoutMS: 5000 });
    const db = mongoose.connection.db;
    const users = db.collection("users");
    const pendings = db.collection("pendingregistrations");
    const resets = db.collection("passwordresets");
    const limits = db.collection("emailsendlimits");
    const past = new Date(Date.now() - 2 * 60 * 1000);
    const skipCooldown = () => limits.updateMany({}, { $set: { lastSentAt: past } });

    // Accounts as older versions of PrepAI stored them.
    const User = require("../models/user.js");
    const legacy = async (email, fields, password) => {
        const user = new User({ name: "Older Student", email });
        if (password) await user.setPassword(password);
        const hash = password ? { hash: user.get("hash"), salt: user.get("salt") } : {};
        await users.insertOne({ name: "Older Student", email, college: "GNDEC", ...hash, ...fields });
    };
    await mongoose.connection.db.dropDatabase();
    await users.createIndex({ email: 1 }, { unique: true });
    await users.createIndex({ emailCanonical: 1 });
    await users.createIndex({ googleId: 1 }, { sparse: true });
    await legacy("old@example.com", {}, "oldpass");
    await legacy("verified@example.com", { emailVerified: true }, "oldpass");
    await legacy("google.only@gmail.com", { emailVerified: true, googleId: "g-123" });

    const mail = await startMailServer();
    const port = await freePort();
    base = `http://127.0.0.1:${port}`;
    let log = "";
    const app = spawn(process.execPath, ["app.js"], {
        cwd: ROOT,
        env: {
            ...process.env,
            PORT: String(port), MONGO_URL: mongoUrl, FRONTEND_ORIGIN: "http://localhost:5173",
            SESSION_SECRET: crypto.randomBytes(32).toString("hex"),
            SMTP_HOST: "127.0.0.1", SMTP_PORT: String(mail.address().port),
            SMTP_USER: "test@prepai.test", SMTP_PASSWORD: "test", SMTP_PASS: "", EMAIL_FROM: "PrepAI <test@prepai.test>", MAIL_FROM: "",
        },
    });
    app.stdout.on("data", (chunk) => { log += chunk; });
    app.stderr.on("data", (chunk) => { log += chunk; });

    try {
        for (let i = 0; i < 100 && !/get a code when they next log in/.test(log); i++) await new Promise((r) => setTimeout(r, 100));

        console.log("\n--- Older accounts and database setup");
        check("the server logged in to the mail server at start", /Email is ready/.test(log), log);
        const names = (await users.indexes()).map((index) => index.name);
        check("a unique index stops duplicate mailboxes", names.includes("emailCanonical_unique") && !names.includes("emailCanonical_1"), names);
        check("the old Google index is gone", !names.includes("googleId_1"), names);
        check("no existing account was deleted", (await users.countDocuments({})) === 3);
        check("the server reports accounts without a password", /1 account\(s\) have no password/.test(log), log);
        for (const [label, collection] of [["sign-ups", pendings], ["reset requests", resets], ["send limits", limits]]) {
            check(`MongoDB deletes expired ${label} by itself`, (await collection.indexes()).some((index) => index.expireAfterSeconds === 0));
        }

        console.log("\n--- Sign-up form");
        const a = browser();
        const problem = async (data) => (await a.post("/api/auth/register", signUp("new@example.com", data)));
        check("invalid email is refused", (await problem({ email: "not-an-email" })).body?.errors?.email?.includes("valid email"));
        check("short password is refused", (await problem({ password: "abc1", confirmPassword: "abc1" })).status === 400);
        check("password without a number is refused", (await problem({ password: "onlyletters", confirmPassword: "onlyletters" })).status === 400);
        check("password mismatch is refused", (await problem({ confirmPassword: "Different2026" })).body?.errors?.confirmPassword === "The passwords don't match.");
        check("missing name is refused", (await problem({ name: "" })).status === 400);
        check("an object instead of an email is refused", (await problem({ email: { $gt: "" } })).status === 400);
        check("a registered email is refused clearly", (await problem({ email: "verified@example.com" })).body?.code === "ACCOUNT_EXISTS");
        check("the same Gmail mailbox written differently is refused", (await problem({ email: "googleonly+x@gmail.com" })).body?.code === "ACCOUNT_EXISTS");
        check("none of these sent an email", inbox.length === 0);

        refuseMail = true;
        const undelivered = await problem({});
        check("a delivery failure is reported, not hidden", undelivered.status === 502 && undelivered.body.code === "EMAIL_FAILED", undelivered);
        check("...and leaves no waiting sign-up behind", (await pendings.countDocuments({})) === 0);
        refuseMail = false;

        await new Promise((done) => setTimeout(done, 300));
        check("the server window says why it failed", /Verification email failed: The email provider rejected/.test(log) && /The provider said: Invalid login: 535|The provider said: 535/.test(log), log.slice(-400));

        console.log("\n--- Codes");
        const sent = await problem({});
        const first = codeFor("new@example.com");
        check("a valid sign-up sends a 6-digit code", sent.status === 202 && /^\d{6}$/.test(first || ""), sent);
        check("the address is masked", sent.body.verification?.email === "ne****@example.com", sent.body);
        check("the answer doesn't contain the code", !sent.text.includes(first));
        check("the code lasts 10 minutes", Math.abs(new Date(sent.body.verification.codeExpiresAt) - new Date(sent.body.verification.serverTime) - 600_000) < 3000);
        const stored = await pendings.findOne({ email: "new@example.com" });
        check("only hashes are stored", stored.codeHash.length === 64 && !JSON.stringify(stored).includes(first) && !JSON.stringify(stored).includes(PASSWORD));
        check("no account exists before verification", (await users.countDocuments({ email: "new@example.com" })) === 0);
        check("the waiting person isn't logged in", (await a.get("/api/auth/me")).body.authenticated === false);
        check("...and can't open protected data", (await a.get("/api/dashboard/stats")).status === 401 || (await a.get("/api/profile")).status === 401);
        check("...and can't log in with the new password", (await browser().post("/api/auth/login", { email: "new@example.com", password: PASSWORD })).status === 401);
        check("the cookie is HttpOnly and SameSite", /HttpOnly/i.test(sent.setCookie) && /SameSite=Lax/i.test(sent.setCookie), sent.setCookie);
        check("the page survives a reload", (await a.get("/api/auth/verification")).body.verification?.email === "ne****@example.com");

        const verify = (who, code) => who.post("/api/auth/verification/verify", { code });
        check("letters are refused", (await verify(a, "12ab56")).status === 400);
        const wrong = await verify(a, wrongCode(first));
        check("a wrong code is refused, with the tries left", wrong.status === 400 && wrong.body.attemptsLeft === 4, wrong.body);
        check("the right code doesn't work in another browser", (await verify(browser(), first)).status === 404);

        const early = await a.post("/api/auth/verification/resend");
        check("resending within 60 seconds is refused", early.status === 429 && early.body.retryAfter > 50, early.body);
        await skipCooldown();
        const burst = await Promise.all(Array.from({ length: 6 }, () => a.post("/api/auth/verification/resend")));
        check("of 6 resends at the same moment, one is sent", burst.filter((r) => r.status === 200).length === 1, burst.map((r) => r.status));
        const second = codeFor("new@example.com");
        check("the old code stopped working", second !== first ? (await verify(a, first)).body.code === "CODE_INCORRECT" : true);

        await pendings.updateOne({ email: "new@example.com" }, { $set: { codeExpiresAt: past } });
        const expired = await verify(a, second);
        check("an expired code is refused", expired.status === 410 && expired.body.code === "CODE_EXPIRED", expired.body);

        await skipCooldown();
        await a.post("/api/auth/verification/resend");
        const third = codeFor("new@example.com");
        const guesses = await Promise.all(Array.from({ length: 12 }, () => verify(a, wrongCode(third))));
        check("of 12 guesses at the same moment, only 5 are checked", guesses.filter((r) => r.body.code === "CODE_INCORRECT").length === 4, guesses.map((r) => r.body.code));
        check("after 5 wrong tries even the right code is refused", (await verify(a, third)).body.code === "TOO_MANY_ATTEMPTS");

        console.log("\n--- Account creation");
        await skipCooldown();
        await a.post("/api/auth/verification/resend");
        const fourth = codeFor("new@example.com");
        const before = a.cookie();
        const race = await Promise.all([verify(a, fourth), verify(a, fourth), verify(a, fourth)]);
        const created = race.find((r) => r.status === 201);
        check("the right code creates the account", Boolean(created), race.map((r) => [r.status, r.body.code]));
        check("three clicks at once create one account", race.filter((r) => r.status === 201).length === 1 && (await users.countDocuments({ email: "new@example.com" })) === 1);
        const account = await users.findOne({ email: "new@example.com" });
        check("verified, default role, preferences and name are saved", account.emailVerified === true && account.role === "student" && account.preferences?.language === "Python" && account.name === "Test Student", account);
        check("the password is saved only as a hash", account.hash.length === 1024 && !JSON.stringify(account).includes(PASSWORD));
        check("the waiting sign-up is deleted", (await pendings.countDocuments({ email: "new@example.com" })) === 0);
        check("a used code can't be used again", (await verify(a, fourth)).status === 404);

        // The parallel clicks share one cookie jar, so log in again for a clean session.
        const b = browser();
        const login = await b.post("/api/auth/login", { email: "New@Example.com", password: PASSWORD });
        check("the new account can log in", login.status === 200 && login.body.user.emailVerified === true, login.body);
        check("login gives a new session id", before !== b.cookie());
        check("protected data opens after login", (await b.get("/api/profile")).status === 200);

        const solo = browser();
        await solo.post("/api/auth/register", signUp("solo@example.com"));
        const soloDone = await verify(solo, codeFor("solo@example.com"));
        check("verification logs the person in", soloDone.status === 201 && (await solo.get("/api/auth/me")).body.user?.email === "solo@example.com");

        const [p1, p2] = [browser(), browser()];
        await p1.post("/api/auth/register", signUp("same@example.com"));
        const code1 = codeFor("same@example.com");
        await skipCooldown();
        await p2.post("/api/auth/register", signUp("same@example.com", { password: "Another2026", confirmPassword: "Another2026" }));
        const code2 = codeFor("same@example.com");
        const both = await Promise.all([verify(p1, code1), verify(p2, code2)]);
        check("two people verifying one address at once get one account", both.filter((r) => r.status === 201).length === 1 && both.filter((r) => r.status === 409).length === 1 && (await users.countDocuments({ email: "same@example.com" })) === 1, both.map((r) => r.status));

        const change = browser();
        await change.post("/api/auth/register", signUp("typo@example.com"));
        const cancelled = await change.del("/api/auth/verification");
        check("Change email ends the sign-up and returns the details", cancelled.body.details?.email === "typo@example.com" && (await pendings.countDocuments({ email: "typo@example.com" })) === 0);

        const flood = browser();
        let blocked;
        for (let i = 0; i < 6; i++) { await skipCooldown(); blocked = await flood.post("/api/auth/register", signUp("flood@example.com")); }
        check("a 6th code for one address within an hour is refused", blocked.status === 429 && blocked.body.retryAfter > 3000, blocked.body);

        console.log("\n--- Login");
        const badA = await browser().post("/api/auth/login", { email: "verified@example.com", password: "wrong" });
        const badB = await browser().post("/api/auth/login", { email: "nobody@example.com", password: "wrong" });
        const badC = await browser().post("/api/auth/login", { email: "google.only@gmail.com", password: "wrong" });
        check("wrong password, unknown email and no password look the same", badA.status === 401 && badA.text === badB.text && badA.text === badC.text, [badA.body, badB.body, badC.body]);
        check("login refuses objects", (await browser().post("/api/auth/login", { email: { $gt: "" }, password: { $gt: "" } })).status === 400);
        check("an older verified account logs in as before", (await browser().post("/api/auth/login", { email: "verified@example.com", password: "oldpass" })).status === 200);

        const old = browser();
        const held = await old.post("/api/auth/login", { email: "old@example.com", password: "oldpass" });
        check("an older unverified account gets a code instead of a session", held.status === 403 && held.body.code === "EMAIL_NOT_VERIFIED" && (await old.get("/api/auth/me")).body.authenticated === false, held.body);
        check("...and can't open protected data", (await old.get("/api/profile")).status === 401);
        const oldDone = await verify(old, codeFor("old@example.com"));
        const oldAccount = await users.findOne({ email: "old@example.com" });
        check("...and works after the code, with its data kept", oldDone.status === 200 && oldAccount.emailVerified === true && oldAccount.college === "GNDEC" && (await old.get("/api/profile")).status === 200, oldDone.body);

        await users.updateOne({ email: "solo@example.com" }, { $set: { emailVerified: false } });
        check("an open session stops if the account isn't verified", (await solo.get("/api/profile")).status === 401);
        await users.updateOne({ email: "solo@example.com" }, { $set: { emailVerified: true } });

        console.log("\n--- Forgot password");
        const r = browser();
        const known = await r.post("/api/auth/forgot-password", { email: "new@example.com" });
        const unknown = await browser().post("/api/auth/forgot-password", { email: "nobody@example.com" });
        check("the answer doesn't reveal whether an account exists", known.status === 202 && unknown.status === 202 && known.body.message === unknown.body.message && Object.keys(known.body.reset).join() === Object.keys(unknown.body.reset).join());
        check("an unknown address gets no email", !lastMail("nobody@example.com"));
        const resetCode = codeFor("new@example.com");
        const confirm = (who, code) => who.post("/api/auth/password-reset/verify", { code });
        const setPassword = (who, password) => who.post("/api/auth/reset-password", { password, confirmPassword: password });
        check("the server window says why nothing was sent", /no account in this database uses nob\*\*\*\*@example\.com/.test(log));
        check("a sign-up code can't reset a password", (await verify(r, resetCode)).status === 404);
        check("no new password without the code", (await setPassword(r, "Changed2026")).body.code === "CODE_REQUIRED");
        check("a wrong reset code is refused", (await confirm(r, wrongCode(resetCode))).body.code === "CODE_INCORRECT");
        check("the code doesn't work in another browser", (await confirm(browser(), resetCode)).status === 404);

        await resets.updateOne({ email: "new@example.com" }, { $set: { codeExpiresAt: past } });
        check("an expired reset code is refused", (await confirm(r, resetCode)).body.code === "CODE_EXPIRED");
        check("resending too early is refused", (await r.post("/api/auth/password-reset/resend")).status === 429);
        await skipCooldown();
        const again = await r.post("/api/auth/password-reset/resend");
        const resetCode2 = codeFor("new@example.com");
        check("resend sends a new code and the old one stops working", again.status === 202 && resetCode2 !== resetCode && (await confirm(r, resetCode)).body.code === "CODE_INCORRECT", again.body);

        const confirmed = await confirm(r, resetCode2);
        check("the right code is confirmed by the server", confirmed.status === 200 && confirmed.body.reset.verified === true, confirmed.body);
        check("...and survives a reload", (await r.get("/api/auth/password-reset")).body.reset?.verified === true);
        check("a weak new password is refused", (await setPassword(r, "abc")).status === 400);
        const changed = await setPassword(r, "Changed2026");
        check("the new password is saved", changed.status === 200, changed.body);
        check("it works only once", (await setPassword(r, "Another2026")).status === 404);

        const late = browser();
        await late.post("/api/auth/forgot-password", { email: "same@example.com" });
        await confirm(late, codeFor("same@example.com"));
        await resets.updateOne({ email: "same@example.com" }, { $set: { codeUsedAt: new Date(Date.now() - 11 * 60 * 1000) } });
        check("a confirmed code allows a new password for 10 minutes only", (await setPassword(late, "Changed2026")).status === 404);
        check("the owner is told by email", /Your password was changed/.test(lastMail("new@example.com").raw));
        check("old sessions are logged out", (await b.get("/api/profile")).status === 401);
        check("the old password stops working", (await browser().post("/api/auth/login", { email: "new@example.com", password: PASSWORD })).status === 401);
        const c = browser();
        check("the new password works", (await c.post("/api/auth/login", { email: "new@example.com", password: "Changed2026" })).status === 200);

        const g = browser();
        await g.post("/api/auth/forgot-password", { email: "googleonly@gmail.com" });
        await confirm(g, codeFor("google.only@gmail.com"));
        await setPassword(g, "FirstPass2026");
        const google = await users.findOne({ email: "google.only@gmail.com" });
        check("a former Google-only account sets a password and keeps its data", (await browser().post("/api/auth/login", { email: "google.only@gmail.com", password: "FirstPass2026" })).status === 200 && google.college === "GNDEC");

        console.log("\n--- Logout and Google removal");
        const cookie = c.cookie();
        await c.post("/api/auth/logout");
        const replay = await fetch(`${base}/api/profile`, { headers: { Cookie: cookie, Accept: "application/json" } });
        check("logout ends the session on the server", replay.status === 401);
        for (const route of ["/api/auth/google", "/api/auth/google/callback?code=x", "/api/auth/providers"]) {
            check(`${route.split("?")[0]} is gone`, (await browser().get(route)).status === 404);
        }
        check("the server log contains no code and no password", !inbox.some((m) => { const code = m.raw.match(/Your code: (\d{6})/)?.[1]; return code && log.includes(code); }) && !log.includes(PASSWORD));
        check("the server had no unexpected errors", !/failed: (?!The email provider rejected)|NOT working|TypeError|UnhandledPromise/.test(log), log.split("\n").filter((l) => /fail|Error/.test(l)).slice(0, 5));
    } finally {
        app.kill();
        mail.close();
        await mongoose.connection.db.dropDatabase();
        await mongoose.disconnect();
    }

    console.log(`\n${results.passed} passed, ${results.failed} failed. The temporary database was deleted.\n`);
    process.exit(results.failed ? 1 : 0);
}

main().catch((error) => {
    console.error("\nThe test couldn't run:", error.message);
    if (/ECONNREFUSED|ServerSelection/.test(`${error.message}${error.name}`)) {
        console.error("Start the \"MongoDB Server\" service in Windows Services, then try again.");
    }
    process.exit(1);
});
