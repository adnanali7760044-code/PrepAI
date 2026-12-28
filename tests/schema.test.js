const test = require("node:test");
const assert = require("node:assert/strict");
const { userSchema } = require("../schema.js");

test("user schema accepts valid registration details", () => {
    const { error, value } = userSchema.validate({
        name: "Alex Morgan",
        email: "alex@example.com",
        password: "secure-pass1",
        confirmPassword: "secure-pass1",
    });

    assert.equal(error, undefined);
    assert.deepEqual(value, {
        name: "Alex Morgan",
        email: "alex@example.com",
        password: "secure-pass1",
        confirmPassword: "secure-pass1",
    });
});

test("user schema rejects invalid names, emails, and short passwords", () => {
    const { error } = userSchema.validate({
        name: "A1",
        email: "not-an-email",
        password: "123",
    }, { abortEarly: false });

    assert.ok(error);
    assert.ok(error.details.length >= 3);
});
