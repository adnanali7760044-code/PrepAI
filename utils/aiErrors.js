// One place for every call to Gemini: retries when Google is busy, tries a
// second model when the first is unavailable, and turns failures into a clear
// reason that can be logged and shown to the learner.

const PRIMARY_MODEL = "gemini-3.5-flash-lite";
const FALLBACK_MODEL = "gemini-3.1-flash-lite";

const USER_MESSAGES = {
    AI_NOT_CONFIGURED: "AI isn't set up: GEMINI_API_KEY is missing from the backend .env file. Add it and restart the server.",
    AI_KEY_INVALID: "Google rejected the Gemini API key. Create a new key in Google AI Studio, put it in the backend .env file and restart the server.",
    AI_KEY_BLOCKED: "Google blocked this Gemini API key or its project. Create a new key in Google AI Studio, put it in the backend .env file and restart the server.",
    AI_QUOTA: "The Gemini API limit has been reached for now. Wait a minute and try again. If it keeps happening, the daily limit is used up.",
    AI_MODEL_NOT_FOUND: "The Gemini model isn't available for this API key. Set GEMINI_MODEL in the backend .env file to a current model.",
    AI_REGION: "Gemini isn't available for this account or location.",
    AI_BUSY: "Google's AI service is busy right now. Please try again in a minute.",
    AI_OFFLINE: "The server couldn't reach Google's AI service. Check its internet connection and try again.",
    AI_BAD_RESPONSE: "The AI sent back an incomplete answer. Please try again.",
    AI_UNVERIFIED: "The AI couldn't write enough questions that passed our answer check. Please try again, or choose fewer questions.",
    AI_FAILED: "The AI request failed. Please try again.",
};

class AiError extends Error {
    constructor(code, detail = "", status) {
        super(USER_MESSAGES[code] || USER_MESSAGES.AI_FAILED);
        this.name = "AiError";
        this.code = code;
        this.detail = detail;
        this.status = status;
        // Not 500, so the API error handler passes the message on.
        this.statusCode = ["AI_BAD_RESPONSE", "AI_UNVERIFIED"].includes(code) ? 502 : 503;
    }
}

// Never let a key reach the logs.
function redact(text) {
    return String(text || "").replace(/\b(AIza[\w-]{10,}|AQ\.[\w.-]{10,})/g, "[key hidden]");
}

// The Gemini SDK puts Google's JSON error body in error.message.
function getGoogleMessage(error) {
    const raw = String(error?.message || "");
    try {
        const body = JSON.parse(raw.slice(raw.indexOf("{")));
        return body?.error?.message || raw;
    } catch {
        return raw;
    }
}

function toAiError(error) {
    if (error instanceof AiError) return error;

    const status = Number(error?.status) || undefined;
    const raw = String(error?.message || "");
    const detail = redact(getGoogleMessage(error)).slice(0, 400);
    const make = (code) => new AiError(code, detail, status);

    if (/GEMINI_API_KEY is missing/.test(raw)) return make("AI_NOT_CONFIGURED");
    if (/location is not supported/i.test(raw)) return make("AI_REGION");
    if (status === 401 || /API_KEY_INVALID|api key not valid|api key expired/i.test(raw)) return make("AI_KEY_INVALID");
    if (status === 403) return make("AI_KEY_BLOCKED");
    if (status === 429) return make("AI_QUOTA");
    if (status === 404) return make("AI_MODEL_NOT_FOUND");
    if (status >= 500) return make("AI_BUSY");
    if (!status && /fetch failed|ENOTFOUND|ECONN|ETIMEDOUT|network|timed? ?out|abort/i.test(raw)) return make("AI_OFFLINE");
    return make("AI_FAILED");
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Sends one request. Busy: retry once, then use the second model. Limit reached
// or model missing: go straight to the second model.
async function generateContent(client, request, { retryDelayMs = 1200 } = {}) {
    const primary = process.env.GEMINI_MODEL || PRIMARY_MODEL;
    const fallback = process.env.GEMINI_FALLBACK_MODEL || FALLBACK_MODEL;
    const send = (model) => client.models.generateContent({ ...request, model });

    let failure;
    try {
        return await send(primary);
    } catch (error) {
        failure = toAiError(error);
    }

    if (failure.code === "AI_BUSY" || failure.code === "AI_OFFLINE") {
        await wait(retryDelayMs);
        try {
            return await send(primary);
        } catch (error) {
            failure = toAiError(error);
        }
    }

    if (fallback !== primary && ["AI_BUSY", "AI_QUOTA", "AI_MODEL_NOT_FOUND"].includes(failure.code)) {
        try {
            return await send(fallback);
        } catch {
            // Report the first model's problem: that's the one to fix.
        }
    }

    throw failure;
}

// Prints the real reason in the backend window.
function logAiError(label, error) {
    const code = error?.code || error?.name || "Error";
    const status = error?.status ? ` (HTTP ${error.status})` : "";
    console.error(`${label}: ${code}${status} - ${redact(error?.detail || error?.message)}`);
}

// The message for the learner, or `fallback` if this wasn't an AI failure.
function getAiUserMessage(error, fallback) {
    return error instanceof AiError ? error.message : fallback;
}

module.exports = { AiError, toAiError, generateContent, logAiError, getAiUserMessage, redact, PRIMARY_MODEL };
