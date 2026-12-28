const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

process.env.SESSION_SECRET ||= "test-secret-test-secret-test-secret";
const otp = require("../utils/otp.js");
const mailer = require("../utils/mailer.js");
const templates = require("../utils/emailTemplates.js");
const schemas = require("../schema.js");
const { endUnusableSessions, isloggedIn } = require("../middlewares.js");
const { startSession, getPublicUser } = require("../utils/session.js");
const User = require("../models/user.js");

// The full workflow (database, HTTP, email) is tested by `npm run test:auth`.

test("codes are always six digits and well spread", () => {
    const codes = Array.from({ length: 3000 }, otp.generateCode);
    assert.ok(codes.every((code) => /^\d{6}$/.test(code)));
    assert.ok(new Set(codes).size > 2900);
    assert.ok(codes.some((code) => code.startsWith("0")), "leading zeros are kept");
});

test("a code's hash depends on the request, the salt and the server secret", () => {
    const hash = otp.hashCode("123456", "salt", "request-1");
    assert.notEqual(hash, otp.hashCode("123456", "salt", "request-2"));
    assert.notEqual(hash, otp.hashCode("123456", "other", "request-1"));
    const saved = process.env.SESSION_SECRET;
    process.env.SESSION_SECRET = "another-secret";
    assert.notEqual(hash, otp.hashCode("123456", "salt", "request-1"));
    process.env.SESSION_SECRET = saved;
});

test("a new code lasts 10 minutes, waits 60 seconds and starts with no attempts", () => {
    const { code, fields } = otp.newCode("id", 1_000_000);
    assert.equal(fields.codeExpiresAt.getTime(), 1_000_000 + 600_000);
    assert.equal(fields.resendAt.getTime(), 1_000_000 + 60_000);
    assert.equal(fields.attempts, 0);
    assert.ok(!JSON.stringify(fields).includes(code));
});

test("emails are masked", () => {
    assert.equal(otp.maskEmail("haroon@gmail.com"), "har****@gmail.com");
    assert.equal(otp.maskEmail("ab@x.com"), "a****@x.com");
    assert.equal(otp.maskEmail("a@x.com"), "a****@x.com");
});

test("the browser never receives the code, its hash or a password hash", () => {
    const described = otp.describeRequest({
        email: "haroon@gmail.com", attempts: 2, codeHash: "secret-hash", codeSalt: "secret-salt", passwordHash: "secret-pass",
    });
    assert.equal(described.attemptsLeft, 3);
    assert.doesNotMatch(JSON.stringify(described), /secret|haroon/);
    assert.equal(getPublicUser(new User({ name: "A", email: "a@x.com" })).hash, undefined);
});

test("sign-up rules: password strength, matching passwords, tidy email", () => {
    const base = { name: "Alex Morgan", email: " Alex@Example.com ", password: "Placement1", confirmPassword: "Placement1" };
    assert.equal(schemas.userSchema.validate(base).value.email, "alex@example.com");
    for (const password of ["short1", "allletters", "1234567890", "a1".repeat(65)]) {
        assert.ok(schemas.userSchema.validate({ ...base, password, confirmPassword: password }).error, password);
    }
    assert.match(schemas.userSchema.validate({ ...base, confirmPassword: "Placement2" }).error.message, /don't match/);
    assert.ok(schemas.codeSchema.validate({ code: 123456 }, { convert: false }).error);
    assert.ok(schemas.loginSchema.validate({ email: { $gt: "" }, password: "x" }).error);
});

test("the verification email has the subject, the code, the expiry and the warning", () => {
    const mail = templates.verificationEmail({ name: "<b>Eve</b>", code: "042917" });
    assert.equal(mail.subject, "Verify your email address | PrepAI");
    for (const body of [mail.text, mail.html]) {
        assert.match(body, /042917/);
        assert.match(body, /10 minutes/);
        assert.match(body, /Never share this code/);
        assert.match(body, /Welcome to PrepAI!/);
    }
    assert.doesNotMatch(mail.html, /<b>Eve/, "names can't inject HTML");
});

test("missing email settings are named, and old names still work", () => {
    const names = ["SMTP_HOST", "SMTP_USER", "SMTP_PASSWORD", "SMTP_PASS"];
    const saved = Object.fromEntries(names.map((name) => [name, process.env[name]]));
    names.forEach((name) => delete process.env[name]);
    try {
        assert.deepEqual(mailer.getMissingEmailSettings(), ["SMTP_HOST", "SMTP_USER", "SMTP_PASSWORD"]);
        process.env.SMTP_HOST = "smtp.gmail.com";
        process.env.SMTP_USER = "a@gmail.com";
        process.env.SMTP_PASS = "abcd efgh ijkl mnop";
        assert.equal(mailer.isEmailConfigured(), true);
    } finally {
        names.forEach((name) => (saved[name] === undefined ? delete process.env[name] : (process.env[name] = saved[name])));
        mailer.resetTransporter();
    }
});

test("without email settings, sending fails instead of pretending", async () => {
    if (mailer.isEmailConfigured()) return;
    await assert.rejects(mailer.sendVerificationCode({ to: "a@x.com", code: "123456" }), { code: "EMAIL_NOT_CONFIGURED" });
});

test("unverified accounts can't get or keep a session", async () => {
    await assert.rejects(startSession({ logIn: () => assert.fail("must not log in") }, { emailVerified: false }), /unverified/);

    const run = (user, session) => {
        let loggedOut = false;
        endUnusableSessions({ user, session, logout: (done) => { loggedOut = true; done(); } }, {}, () => {});
        return loggedOut;
    };
    assert.equal(run({ emailVerified: false }, { authAt: 5 }), true);
    assert.equal(run({ emailVerified: true }, {}), false);
    assert.equal(run({ emailVerified: true, passwordChangedAt: new Date(10) }, { authAt: 5 }), true);
    assert.equal(run({ emailVerified: true, passwordChangedAt: new Date(10) }, { authAt: 11 }), false);

    let status;
    const res = { status(code) { status = code; return this; }, json() {} };
    isloggedIn({ isAuthenticated: () => true, user: { emailVerified: false } }, res, () => assert.fail("must not continue"));
    assert.equal(status, 403);
});

test("no Google sign-in code is left", () => {
    const root = path.join(__dirname, "..");
    const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
    assert.equal(pkg.dependencies["passport-google-oauth20"], undefined);
    const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        if (["node_modules", "dist", "tests", "scripts"].includes(entry.name)) return [];
        const full = path.join(dir, entry.name);
        return entry.isDirectory() ? walk(full) : /\.(js|jsx)$/.test(entry.name) ? [full] : [];
    });
    const pattern = /GoogleButton|GoogleIcon|icons-material\/Google|Continue with Google|auth\/google|GOOGLE_CLIENT|google-oauth|googleLinked|googleSignIn/;
    const hits = walk(root).filter((file) => pattern.test(fs.readFileSync(file, "utf8")));
    assert.deepEqual(hits.map((file) => path.relative(root, file)), []);
});
