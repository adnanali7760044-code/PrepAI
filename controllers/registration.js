const mongoose = require("mongoose");

const User = require("../models/user.js");
const { PendingRegistration } = require("../models/emailCode.js");
const { canonicalEmail, describeEmail } = require("../utils/email.js");
const { isEmailConfigured, logEmailError, sendVerificationCode } = require("../utils/mailer.js");
const { accountsReady } = require("../utils/accountSetup.js");
const { DEFAULT_PREFERENCES, findAccountByEmail, getPublicUser, startSession } = require("../utils/session.js");
const {
    checkCode,
    describeRequest,
    maskEmail,
    newCode,
    refundSend,
    releaseCode,
    reserveSend,
    sendCodeError,
    sendWaitError,
} = require("../utils/otp.js");

const PURPOSE = "verify";

const ACCOUNT_EXISTS = {
    success: false,
    code: "ACCOUNT_EXISTS",
    message: "An account with this email already exists. Log in instead.",
    errors: { email: "An account with this email already exists." },
};
const EMAIL_NOT_CONFIGURED = {
    success: false,
    code: "EMAIL_NOT_CONFIGURED",
    message: "PrepAI can't send verification emails yet, because email isn't set up on this server. Ask the site admin to add the SMTP settings.",
};
const EMAIL_FAILED = {
    success: false,
    code: "EMAIL_FAILED",
    message: "PrepAI couldn't send the email. The server window shows the reason. Please try again after it is fixed.",
};

// The waiting sign-up belongs to one browser: its id is kept in the server-side
// session. So a code only works in the browser that asked for it, and nobody
// can swap in their own password while you wait for your email.
async function getPending(req) {
    const id = req.session.pendingRegistration;
    return id && mongoose.isValidObjectId(id) ? PendingRegistration.findById(id) : null;
}

// `existingAccount` tells the page whether to offer "Change email".
function describe(pending) {
    return { ...describeRequest(pending), existingAccount: Boolean(pending.user) };
}

async function dropPending(req) {
    const id = req.session.pendingRegistration;
    if (id) await PendingRegistration.deleteOne({ _id: id });
    delete req.session.pendingRegistration;
}

// Creates the waiting record and emails its code. Returns the record, or
// answers the request itself and returns null.
async function startVerification(req, res, data) {
    if (!isEmailConfigured()) {
        res.status(503).json(EMAIL_NOT_CONFIGURED);
        return null;
    }

    const emailCanonical = canonicalEmail(data.email);
    const permission = await reserveSend(PURPOSE, emailCanonical);
    if (!permission.ok) {
        sendWaitError(res, permission.retryAfter);
        return null;
    }

    const _id = new mongoose.Types.ObjectId();
    const { code, fields } = newCode(_id);
    const pending = await PendingRegistration.create({ _id, ...data, emailCanonical, ...fields });

    try {
        await sendVerificationCode({
            to: pending.email,
            name: data.name,
            code,
            existingAccount: Boolean(pending.user),
        });
    } catch (error) {
        logEmailError("Verification email failed", error);
        await PendingRegistration.deleteOne({ _id });
        await refundSend(PURPOSE, emailCanonical);
        res.status(502).json(EMAIL_FAILED);
        return null;
    }
    console.log(`Verification: the mail provider accepted a code for ${maskEmail(pending.email)}.`);

    // A code sent earlier in this browser stops working now.
    await dropPending(req);
    req.session.pendingRegistration = String(_id);
    return pending;
}

// POST /api/auth/check-email - helps while typing in the sign-up form.
module.exports.CheckEmail = async (req, res) => {
    const info = describeEmail(req.body?.email);

    if (!info.valid) {
        return res.status(400).json({
            success: false,
            ...info,
            exists: false,
            message: info.suggestion
                ? `That email doesn't look right. Did you mean ${info.suggestion}?`
                : "Enter a valid email address, like name@gmail.com.",
        });
    }

    return res.json({ success: true, ...info, exists: Boolean(await findAccountByEmail(info.email)) });
};

// POST /api/auth/register - step 1. Sends a code; does NOT create an account.
module.exports.Register = async (req, res) => {
    const { name, email, password } = res.locals.input;

    if (await findAccountByEmail(email)) {
        return res.status(409).json(ACCOUNT_EXISTS);
    }

    // Hash the password now, so the plain one is never stored, not even here.
    const draft = await new User({ name, email }).setPassword(password);
    const pending = await startVerification(req, res, {
        name,
        email,
        passwordHash: draft.get("hash"),
        passwordSalt: draft.get("salt"),
    });
    if (!pending) return undefined;

    return res.status(202).json({
        success: true,
        message: "We sent a 6-digit code to your email address.",
        verification: describe(pending),
    });
};

// Called by login when the password is right but the email was never verified.
module.exports.startExistingAccountVerification = async (req, res, user) => {
    // Already waiting in this browser with a working code: go back to that screen.
    const current = await getPending(req);
    const stillWorks =
        current &&
        String(current.user) === String(user._id) &&
        !current.codeUsedAt &&
        current.codeExpiresAt > new Date();
    const pending = stillWorks
        ? current
        : await startVerification(req, res, { email: user.email, name: user.name, user: user._id });
    if (!pending) return undefined;

    return res.status(403).json({
        success: false,
        code: "EMAIL_NOT_VERIFIED",
        message: "Verify your email address to finish logging in. We sent you a 6-digit code.",
        verification: describe(pending),
    });
};

// GET /api/auth/verification - lets the page survive a reload.
module.exports.GetVerification = async (req, res) => {
    const pending = await getPending(req);
    return res.json({ success: true, verification: pending ? describe(pending) : null });
};

// POST /api/auth/verification/resend
module.exports.ResendCode = async (req, res) => {
    const pending = await getPending(req);
    if (!pending || pending.codeUsedAt) return sendCodeError(res, { reason: "NO_REQUEST" });
    if (!isEmailConfigured()) return res.status(503).json(EMAIL_NOT_CONFIGURED);

    const permission = await reserveSend(PURPOSE, pending.emailCanonical);
    if (!permission.ok) return sendWaitError(res, permission.retryAfter);

    // Saving the new hash replaces the old one, so the old code stops working.
    const { code, fields } = newCode(pending._id);
    const updated = await PendingRegistration.findOneAndUpdate(
        { _id: pending._id, codeUsedAt: null },
        { $set: fields },
        { returnDocument: "after" }
    );
    if (!updated) return sendCodeError(res, { reason: "NO_REQUEST" });

    try {
        await sendVerificationCode({
            to: updated.email,
            name: updated.name,
            code,
            existingAccount: Boolean(updated.user),
        });
    } catch (error) {
        logEmailError("Verification email failed", error);
        await PendingRegistration.updateOne(
            { _id: updated._id, codeHash: updated.codeHash },
            { $set: { codeExpiresAt: new Date(), resendAt: new Date() } }
        );
        await refundSend(PURPOSE, pending.emailCanonical);
        return res.status(502).json(EMAIL_FAILED);
    }

    console.log(`Verification: the mail provider accepted a new code for ${maskEmail(updated.email)}.`);
    return res.json({
        success: true,
        message: "We sent a new code. The old one no longer works.",
        verification: describe(updated),
    });
};

// DELETE /api/auth/verification - "Change email".
module.exports.CancelVerification = async (req, res) => {
    const pending = await getPending(req);
    const details = pending && !pending.user ? { name: pending.name, email: pending.email } : null;
    await dropPending(req);
    return res.json({ success: true, details });
};

// The one place where an account is created. Name, verified email, password
// hash, role and preferences are all in one document, and MongoDB writes one
// document completely or not at all. The unique indexes refuse a second one.
async function createAccount(pending) {
    const user = new User({
        name: pending.name,
        email: pending.email,
        emailVerified: true,
        role: "student",
        preferences: { ...DEFAULT_PREFERENCES },
    });
    user.set("hash", pending.passwordHash);
    user.set("salt", pending.passwordSalt);
    return user.save();
}

// POST /api/auth/verification/verify - step 2. The right code activates the account.
module.exports.VerifyCode = async (req, res) => {
    const id = req.session.pendingRegistration;
    if (!id || !mongoose.isValidObjectId(id)) return sendCodeError(res, { reason: "NO_REQUEST" });

    // Never create accounts before the duplicate protection is ready.
    await accountsReady();

    const result = await checkCode(PendingRegistration, id, res.locals.input.code);
    if (!result.ok) return sendCodeError(res, result);

    const pending = result.record;
    let user;
    try {
        user = pending.user
            ? await User.findOneAndUpdate(
                { _id: pending.user },
                { $set: { emailVerified: true } },
                { returnDocument: "after" }
            )
            : (await findAccountByEmail(pending.email))
                ? null
                : await createAccount(pending);
    } catch (error) {
        // 11000: another request created this account a moment earlier.
        if (error.code !== 11000) {
            await releaseCode(PendingRegistration, pending);
            throw error;
        }
        user = null;
    }

    await dropPending(req);
    if (!user) return res.status(409).json(ACCOUNT_EXISTS);

    await startSession(req, user);
    return res.status(pending.user ? 200 : 201).json({
        success: true,
        message: pending.user ? "Your email address is verified." : "Your PrepAI account is ready.",
        created: !pending.user,
        user: getPublicUser(user),
    });
};
