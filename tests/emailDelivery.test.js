const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const net = require("node:net");
const os = require("node:os");
const path = require("node:path");

const mailer = require("../utils/mailer.js");
const { applyChanges, watchEnvFile } = require("../utils/envReload.js");

const NAMES = ["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASSWORD", "SMTP_PASS", "EMAIL_FROM"];

async function withSettings(settings, run) {
    const saved = Object.fromEntries(NAMES.map((name) => [name, process.env[name]]));
    NAMES.forEach((name) => delete process.env[name]);
    Object.assign(process.env, settings);
    mailer.resetTransporter();
    try {
        return await run();
    } finally {
        NAMES.forEach((name) => (saved[name] === undefined ? delete process.env[name] : (process.env[name] = saved[name])));
        mailer.resetTransporter();
    }
}

// Accepts one password only, like a real provider.
function mailServer(password) {
    const server = net.createServer((socket) => {
        socket.on("error", () => {});
        socket.write("220 test\r\n");
        socket.on("data", (data) => {
            const line = data.toString();
            if (/^EHLO/i.test(line)) socket.write("250-test\r\n250 AUTH PLAIN\r\n");
            else if (/^AUTH PLAIN/i.test(line)) {
                const sent = Buffer.from(line.trim().split(" ")[2], "base64").toString().split("\0")[2];
                socket.write(sent === password ? "235 ok\r\n" : "535-5.7.8 Username and Password not accepted for me@gmail.com\r\n535 5.7.8 BadCredentials\r\n");
            } else if (/^QUIT/i.test(line)) socket.end("221 bye\r\n");
            else socket.write("250 ok\r\n");
        });
    });
    return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server)));
}

test("a corrected password works after .env changes, without a restart", async () => {
    const server = await mailServer("right");
    try {
        await withSettings({ SMTP_HOST: "127.0.0.1", SMTP_PORT: String(server.address().port), SMTP_USER: "me@gmail.com", SMTP_PASSWORD: "wrong" }, async () => {
            const error = await mailer.verifyEmailConnection().then(() => null, (failure) => failure);
            assert.equal(error.code, "EAUTH");
            assert.match(mailer.getProviderReply(error), /535/);
            assert.doesNotMatch(mailer.getProviderReply(error), /me@gmail\.com/);

            const { applied } = applyChanges({ SMTP_PASSWORD: "wrong" }, { SMTP_PASSWORD: "right" });
            assert.deepEqual(applied, ["SMTP_PASSWORD"]);
            mailer.resetTransporter();
            await mailer.verifyEmailConnection();
        });
    } finally {
        server.close();
    }
});

test("the .env watcher reports a saved change", async () => {
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "prepai-")), ".env");
    fs.writeFileSync(file, "PREPAI_TEST_SETTING=old\nSESSION_SECRET=a\n");
    process.env.PREPAI_TEST_SETTING = "old";
    let stop;
    // The watcher doesn't keep Node running, so this timer does.
    const keepAlive = setInterval(() => {}, 50);
    try {
        const change = new Promise((resolve) => { stop = watchEnvFile(resolve, { file, interval: 30 }); });
        await new Promise((resolve) => setTimeout(resolve, 120));
        fs.writeFileSync(file, "PREPAI_TEST_SETTING=newer\nSESSION_SECRET=b\n");
        assert.deepEqual(await change, { applied: ["PREPAI_TEST_SETTING"], restart: ["SESSION_SECRET"] });
        assert.equal(process.env.PREPAI_TEST_SETTING, "newer");
    } finally {
        stop();
        clearInterval(keepAlive);
        delete process.env.PREPAI_TEST_SETTING;
    }
});

test("settings that came from the hosting provider are not overwritten", () => {
    process.env.PREPAI_TEST_SETTING = "from-host";
    assert.deepEqual(applyChanges({ PREPAI_TEST_SETTING: "a" }, { PREPAI_TEST_SETTING: "b" }).applied, []);
    assert.equal(process.env.PREPAI_TEST_SETTING, "from-host");
    delete process.env.PREPAI_TEST_SETTING;
});

test("each kind of mail failure gets its own explanation", () => {
    const explain = (error) => mailer.explainEmailError(error);
    assert.match(explain({ code: "EAUTH" }), /App Password/);
    assert.match(explain({ code: "EDNS" }), /SMTP_HOST/);
    assert.match(explain({ code: "ETIMEDOUT" }), /hotspot/);
    assert.match(explain({ code: "ESOCKET", message: "self-signed certificate in certificate chain" }), /antivirus/);
    assert.match(explain({ code: "EMESSAGE", responseCode: 550 }), /550/);
});
