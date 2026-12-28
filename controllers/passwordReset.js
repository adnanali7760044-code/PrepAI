const mongoose = require("mongoose");

const User = require("../models/user.js");
const { PasswordReset } = require("../models/emailCode.js");
const { canonicalEmail } = require("../utils/email.js");
const {
    isEmailConfigured,
    logEmailError,
    sendPasswordChangedNotice,
    sendPasswordResetCode,
    verifyEmailConnection,
} = require("../utils/mailer.js");
const { findAccountByEmail } = require("../utils/session.js");
const {
    checkCode,
    describeRequest,
    maskEmail,
    newCode,
    refundSend,
    reserveSend,
    sendCodeError,
    sendWaitError,
} = require("../utils/otp.js");

const PURPOSE = "reset";
// How long a confirmed code allows choosing a new password.
const PASSWORD_WINDOW_MS = 10 * 60 * 1000;

const EMAIL_NOT_CONFIGURED = {
    success: false,
    code: "EMAIL_NOT_CONFIGURED",
    message: "PrepAI can't send password reset emails yet, because email isn't set up on this server. Ask the site admin to add the SMTP settings.",
};
const EMAIL_FAILED = {
    success: false,
    code: "EMAIL_FAILED",
    message: "PrepAI couldn't send the email. The server window shows the reason. Please try again after it is fixed.",
};
// The same words whether or not the account exists.
const SENT_MESSAGE = "If a PrepAI account uses this email, a 6-digit code is on its way.";

async function getReset(req) {
    const id = req.session.passwordReset;
    return id && mongoose.isValidObjectId(id) ? PasswordReset.findById(id) : null;
}

const isConfirmed = (reset) =>
    Boolean(reset.codeUsedAt) && reset.codeUsedAt.getTime() > Date.now() - PASSWORD_WINDOW_MS;

function describe(reset) {
    return { ...describeRequest(reset), verified: isConfirmed(reset) };
}

async function dropReset(req) {
    const id = req.session.passwordReset;
    if (id) await PasswordReset.deleteOne({ _id: id });
    delete req.session.passwordReset;
}

// Unknown addresses still make the server contact the mail provider, so a
// failure and the time taken don't reveal whether an account exists.
async function deliver(email, user, code) {
    if (user) {
        await sendPasswordResetCode({ to: user.email, name: user.name, code });
        console.log(`Password reset: the mail provider accepted a code for ${maskEmail(user.email)}.`);
        return;
    }
    await verifyEmailConnection();
    // The browser isn't told, but whoever runs the server needs to know.
    console.warn(
        `Password reset: no email was sent, because no account in this database uses ${maskEmail(email)}. ` +
            "Check the spelling. Accounts made on another computer are in that computer's database."
    );
}

async function startReset(req, res, email) {
    if (!isEmailConfigured()) return res.status(503).json(EMAIL_NOT_CONFIGURED);

    const emailCanonical = canonicalEmail(email);
    const permission = await reserveSend(PURPOSE, emailCanonical);
    if (!permission.ok) return sendWaitError(res, permission.retryAfter);

    const user = await findAccountByEmail(email);
    const _id = new mongoose.Types.ObjectId();
    const { code, fields } = newCode(_id);
    const reset = await PasswordReset.create({ _id, email, emailCanonical, user: user?._id || null, ...fields });

    try {
        await deliver(email, user, code);
    } catch (error) {
        logEmailError("Password reset email failed", error);
        await PasswordReset.deleteOne({ _id });
        await refundSend(PURPOSE, emailCanonical);
        return res.status(502).json(EMAIL_FAILED);
    }

    await dropReset(req);
    req.session.passwordReset = String(_id);
    return res.status(202).json({ success: true, message: SENT_MESSAGE, reset: describe(reset) });
}

// POST /api/auth/forgot-password
module.exports.ForgotPassword = (req, res) => startReset(req, res, res.locals.input.email);

// GET /api/auth/password-reset - lets the page survive a reload.
module.exports.GetReset = async (req, res) => {
    const reset = await getReset(req);
    // A confirmed code whose 10 minutes are over can't be used any more.
    const usable = reset && (!reset.codeUsedAt || isConfirmed(reset));
    return res.json({ success: true, reset: usable ? describe(reset) : null });
};

// POST /api/auth/password-reset/resend - a new request replaces the old one.
module.exports.ResendReset = async (req, res) => {
    const reset = await getReset(req);
    if (!reset) return sendCodeError(res, { reason: "NO_REQUEST" });
    return startReset(req, res, reset.email);
};

// POST /api/auth/password-reset/verify - step 1: the code.
module.exports.VerifyReset = async (req, res) => {
    const id = req.session.passwordReset;
    if (!id || !mongoose.isValidObjectId(id)) return sendCodeError(res, { reason: "NO_REQUEST" });

    const result = await checkCode(PasswordReset, id, res.locals.input.code);
    if (!result.ok) return sendCodeError(res, result);

    return res.json({
        success: true,
        message: "Code confirmed. Now choose a new password.",
        reset: describe(result.record),
    });
};

// POST /api/auth/reset-password - step 2: the new password. Only works in the
// browser that entered the right code, for 10 minutes, and once.
module.exports.ResetPassword = async (req, res) => {
    const id = req.session.passwordReset;
    if (!id || !mongoose.isValidObjectId(id)) return sendCodeError(res, { reason: "NO_REQUEST" });

    const { password } = res.locals.input;
    const reset = await PasswordReset.findOneAndDelete({
        _id: id,
        user: { $ne: null },
        codeUsedAt: { $gt: new Date(Date.now() - PASSWORD_WINDOW_MS) },
    });
    if (!reset) {
        const waiting = await PasswordReset.findById(id);
        if (waiting && !waiting.codeUsedAt) {
            return res.status(403).json({
                success: false,
                code: "CODE_REQUIRED",
                message: "Enter the code from your email first.",
            });
        }
        await dropReset(req);
        return sendCodeError(res, { reason: "NO_REQUEST" });
    }

    const user = await User.findById(reset.user);
    if (!user) {
        delete req.session.passwordReset;
        return sendCodeError(res, { reason: "NO_REQUEST" });
    }

    try {
        await user.setPassword(password);
        user.passwordChangedAt = new Date();
        // The code reached this inbox, so the address is proven too. This is also
        // how accounts that only had Google sign-in get their first password.
        user.emailVerified = true;
        await user.save();
    } catch (error) {
        // Saving failed, so let the person try again without a new code.
        await PasswordReset.create(reset.toObject());
        throw error;
    }

    // Every other open request for this account stops working as well.
    await PasswordReset.deleteMany({ user: user._id });
    delete req.session.passwordReset;

    let noticeSent = true;
    try {
        await sendPasswordChangedNotice({ to: user.email, name: user.name, changedAt: user.passwordChangedAt });
    } catch (error) {
        noticeSent = false;
        logEmailError("Password change notice failed", error);
    }

    return res.json({
        success: true,
        noticeSent,
        message: "Your password was changed. Log in with your new password.",
    });
};
