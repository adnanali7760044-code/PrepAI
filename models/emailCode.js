const mongoose = require("mongoose");

// Fields shared by everything that is confirmed with an emailed code.
// The code itself is never stored: only a keyed hash of it (see utils/otp.js).
const codeFields = {
    email: { type: String, required: true },
    emailCanonical: { type: String, required: true, index: true },
    codeHash: { type: String },
    codeSalt: { type: String },
    codeExpiresAt: { type: Date },
    codeUsedAt: { type: Date, default: null },
    attempts: { type: Number, default: 0 },
    resendAt: { type: Date },
    // MongoDB deletes the record by itself once this time has passed.
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
};

// A sign-up that is waiting for its code. This is NOT an account: nobody can
// log in with it. `user` is only set when an older, unverified account is
// verifying its email instead of a new person signing up.
const pendingRegistrationSchema = new mongoose.Schema(
    {
        ...codeFields,
        name: { type: String },
        passwordHash: { type: String },
        passwordSalt: { type: String },
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    },
    { timestamps: true }
);

// A "forgot password" request. `user` is null when no account uses the email;
// such a request can never succeed, but it looks the same from outside.
const passwordResetSchema = new mongoose.Schema(
    {
        ...codeFields,
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    },
    { timestamps: true }
);

// Counts the codes sent to one address, so nobody can flood an inbox.
// _id is "<purpose>:<canonical email>", which makes every update atomic.
const emailSendLimitSchema = new mongoose.Schema({
    _id: { type: String },
    count: { type: Number, default: 0 },
    windowStart: { type: Date, required: true },
    lastSentAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
});

module.exports = {
    PendingRegistration: mongoose.model("PendingRegistration", pendingRegistrationSchema),
    PasswordReset: mongoose.model("PasswordReset", passwordResetSchema),
    EmailSendLimit: mongoose.model("EmailSendLimit", emailSendLimitSchema),
};
