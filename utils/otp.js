// One-time codes: creating, limiting, checking. Everything runs on the server.

const crypto = require("crypto");
const { EmailSendLimit } = require("../models/emailCode.js");

const CODE_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;
// The waiting sign-up or reset request itself, refreshed with each new code.
const REQUEST_TTL_MS = 60 * 60 * 1000;
// At most this many codes per address and purpose per hour.
const MAX_SENDS_PER_WINDOW = 5;
const SEND_WINDOW_MS = 60 * 60 * 1000;

function generateCode() {
    return crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
}

// A six-digit code has only a million values, so a plain hash could be reversed
// by trying them all. Keying it with SESSION_SECRET (which is not in the
// database) stops that. The record id ties a code to one request.
function hashCode(code, salt, recordId) {
    return crypto
        .createHmac("sha256", String(process.env.SESSION_SECRET))
        .update(`prepai-otp:${recordId}:${salt}:${code}`)
        .digest("hex");
}

function newCode(recordId, now = Date.now()) {
    const code = generateCode();
    const codeSalt = crypto.randomBytes(16).toString("hex");
    return {
        code,
        fields: {
            codeSalt,
            codeHash: hashCode(code, codeSalt, recordId),
            codeExpiresAt: new Date(now + CODE_TTL_MS),
            codeUsedAt: null,
            attempts: 0,
            resendAt: new Date(now + RESEND_COOLDOWN_MS),
            expiresAt: new Date(now + REQUEST_TTL_MS),
        },
    };
}

// Reserves permission to send one email. Each step is a single atomic
// database operation, so parallel requests can't both get through.
async function reserveSend(purpose, emailCanonical) {
    const id = `${purpose}:${emailCanonical}`;
    const now = Date.now();
    const cooledDown = { $lte: new Date(now - RESEND_COOLDOWN_MS) };
    const windowEdge = new Date(now - SEND_WINDOW_MS);
    const expiresAt = new Date(now + 2 * SEND_WINDOW_MS);

    const next = await EmailSendLimit.findOneAndUpdate(
        { _id: id, lastSentAt: cooledDown, windowStart: { $gt: windowEdge }, count: { $lt: MAX_SENDS_PER_WINDOW } },
        { $inc: { count: 1 }, $set: { lastSentAt: new Date(now), expiresAt } }
    );
    if (next) return { ok: true };

    const fresh = await EmailSendLimit.findOneAndUpdate(
        { _id: id, lastSentAt: cooledDown, windowStart: { $lte: windowEdge } },
        { $set: { count: 1, windowStart: new Date(now), lastSentAt: new Date(now), expiresAt } }
    );
    if (fresh) return { ok: true };

    try {
        await EmailSendLimit.create({ _id: id, count: 1, windowStart: new Date(now), lastSentAt: new Date(now), expiresAt });
        return { ok: true };
    } catch (error) {
        if (error.code !== 11000) throw error;
    }

    // Blocked: work out how long to wait.
    const current = await EmailSendLimit.findById(id);
    let until = now + RESEND_COOLDOWN_MS;
    if (current) {
        until = current.lastSentAt.getTime() + RESEND_COOLDOWN_MS;
        if (current.count >= MAX_SENDS_PER_WINDOW) {
            until = Math.max(until, current.windowStart.getTime() + SEND_WINDOW_MS);
        }
    }
    return { ok: false, retryAfter: Math.max(1, Math.ceil((until - now) / 1000)) };
}

// The email didn't go out, so don't make the person wait for the next try.
async function refundSend(purpose, emailCanonical) {
    await EmailSendLimit.updateOne(
        { _id: `${purpose}:${emailCanonical}`, count: { $gt: 0 } },
        { $inc: { count: -1 }, $set: { lastSentAt: new Date(0) } }
    );
}

// Checks a code. The attempt is counted BEFORE comparing, in one atomic step,
// so sending many guesses at the same time can't beat the limit of five.
async function checkCode(Model, recordId, code) {
    const now = new Date();
    const record = await Model.findOneAndUpdate(
        { _id: recordId, codeUsedAt: null, codeExpiresAt: { $gt: now }, attempts: { $lt: MAX_ATTEMPTS } },
        { $inc: { attempts: 1 } },
        { returnDocument: "after" }
    );

    if (!record) {
        const existing = await Model.findById(recordId);
        if (!existing) return { ok: false, reason: "NO_REQUEST" };
        if (existing.codeUsedAt) return { ok: false, reason: "CODE_USED" };
        if (existing.attempts >= MAX_ATTEMPTS) return { ok: false, reason: "TOO_MANY_ATTEMPTS" };
        return { ok: false, reason: "CODE_EXPIRED" };
    }

    const expected = Buffer.from(record.codeHash, "hex");
    const actual = Buffer.from(hashCode(code, record.codeSalt, record._id), "hex");
    if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
        const attemptsLeft = Math.max(0, MAX_ATTEMPTS - record.attempts);
        return attemptsLeft
            ? { ok: false, reason: "CODE_INCORRECT", attemptsLeft }
            : { ok: false, reason: "TOO_MANY_ATTEMPTS" };
    }

    // Correct. Claim it, so the same code works exactly once.
    const claimed = await Model.findOneAndUpdate(
        { _id: record._id, codeHash: record.codeHash, codeUsedAt: null },
        { $set: { codeUsedAt: now } },
        { returnDocument: "after" }
    );
    return claimed ? { ok: true, record: claimed } : { ok: false, reason: "CODE_USED" };
}

// Gives a claimed code back when saving failed for a reason the person can retry.
async function releaseCode(Model, record) {
    await Model.updateOne(
        { _id: record._id, codeHash: record.codeHash },
        { $set: { codeUsedAt: null }, $inc: { attempts: -1 } }
    );
}

const REASONS = {
    NO_REQUEST: { status: 404, message: "This request has ended. Please start again." },
    CODE_USED: { status: 409, message: "This code has already been used." },
    CODE_EXPIRED: { status: 410, message: "This code has expired. Choose Resend code to get a new one." },
    TOO_MANY_ATTEMPTS: { status: 429, message: "Too many incorrect codes, so this code no longer works. Choose Resend code to get a new one." },
    CODE_INCORRECT: { status: 400 },
};

function sendCodeError(res, result) {
    const { status, message } = REASONS[result.reason];
    return res.status(status).json({
        success: false,
        code: result.reason,
        attemptsLeft: result.attemptsLeft,
        message:
            message ||
            `That code isn't right. You have ${result.attemptsLeft} ${result.attemptsLeft === 1 ? "try" : "tries"} left.`,
    });
}

function sendWaitError(res, retryAfter) {
    const wait = retryAfter > 90 ? `${Math.ceil(retryAfter / 60)} minutes` : `${retryAfter} seconds`;
    return res.status(429).json({
        success: false,
        code: "WAIT",
        retryAfter,
        message: `A code was sent to this address recently. Please wait ${wait} before asking for another one.`,
    });
}

// "haroon@gmail.com" -> "har****@gmail.com"
function maskEmail(email) {
    const at = email.lastIndexOf("@");
    const local = email.slice(0, at);
    const visible = Math.min(3, Math.ceil(local.length / 2));
    return `${local.slice(0, visible)}****${email.slice(at)}`;
}

// What the browser may know about a request. Never the code or its hash.
function describeRequest(record) {
    return {
        email: maskEmail(record.email),
        codeExpiresAt: record.codeExpiresAt,
        resendAt: record.resendAt,
        attemptsLeft: Math.max(0, MAX_ATTEMPTS - record.attempts),
        serverTime: new Date(),
    };
}

module.exports = {
    CODE_TTL_MS,
    MAX_ATTEMPTS,
    MAX_SENDS_PER_WINDOW,
    RESEND_COOLDOWN_MS,
    checkCode,
    describeRequest,
    generateCode,
    hashCode,
    maskEmail,
    newCode,
    refundSend,
    releaseCode,
    reserveSend,
    sendCodeError,
    sendWaitError,
};
