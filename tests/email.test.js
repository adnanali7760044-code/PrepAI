const test = require("node:test");
const assert = require("node:assert/strict");
const {
    canonicalEmail,
    describeEmail,
    isGmailAddress,
    isValidEmail,
    suggestEmail,
} = require("../utils/email.js");

test("accepts normal addresses and rejects malformed ones", () => {
    for (const ok of ["student@gmail.com", "a.b+c@college.ac.in", "X_Y@Domain.co"]) {
        assert.equal(isValidEmail(ok), true, ok);
    }
    for (const bad of ["", "plain", "a@b", "a@@gmail.com", ".a@gmail.com", "a..b@gmail.com", "a@gmail..com", "a b@gmail.com", "a@-gmail.com"]) {
        assert.equal(isValidEmail(bad), false, bad);
    }
});

test("detects Gmail addresses by domain only", () => {
    assert.equal(isGmailAddress("Someone@GMAIL.com"), true);
    assert.equal(isGmailAddress("someone@googlemail.com"), true);
    assert.equal(isGmailAddress("someone@gmail.co"), false);
    assert.equal(isGmailAddress("someone@outlook.com"), false);
});

test("Gmail dots, +labels and googlemail.com map to one mailbox", () => {
    assert.equal(canonicalEmail("John.Doe+placements@googlemail.com"), "johndoe@gmail.com");
    assert.equal(canonicalEmail("johndoe@gmail.com"), "johndoe@gmail.com");
    // Other providers are only lower-cased: dots can matter there.
    assert.equal(canonicalEmail("John.Doe@Outlook.com"), "john.doe@outlook.com");
});

test("suggests a fix for common domain typos", () => {
    assert.equal(suggestEmail("ayaan@gmial.com"), "ayaan@gmail.com");
    assert.equal(suggestEmail("ayaan@gmail.con"), "ayaan@gmail.com");
    assert.equal(suggestEmail("ayaan@gmail.com"), null);
});

test("describeEmail never claims that a mailbox exists", () => {
    const info = describeEmail("  New.Student@Gmail.com ");
    assert.deepEqual(Object.keys(info).sort(), ["email", "isGmail", "suggestion", "valid"]);
    assert.equal(info.email, "new.student@gmail.com");
    assert.equal(info.isGmail, true);
});
