const test = require("node:test");
const assert = require("node:assert/strict");
const { toAiError, generateContent, redact, getAiUserMessage } = require("../utils/aiErrors");
const { __setAiForTests, generateQuiz } = require("../utils/gemini");

function googleError(status, message, reason = "") {
    const error = new Error(JSON.stringify({ error: { code: status, message, status: reason } }));
    error.status = status;
    return error;
}

// Plays back one step per request: an Error is thrown, anything else returned.
function fakeClient(steps) {
    const models = [];
    return {
        requested: models,
        models: {
            generateContent: async (request) => {
                models.push(request.model);
                const step = steps.shift();
                if (step instanceof Error) throw step;
                return step;
            },
        },
    };
}

test("names the real reason for each Gemini failure", () => {
    const cases = [
        [googleError(400, "API key not valid. Please pass a valid API key.", "INVALID_ARGUMENT"), "AI_KEY_INVALID"],
        [googleError(401, "Request had invalid authentication credentials."), "AI_KEY_INVALID"],
        [googleError(403, "Your project has been denied access.", "PERMISSION_DENIED"), "AI_KEY_BLOCKED"],
        [googleError(429, "You exceeded your current quota.", "RESOURCE_EXHAUSTED"), "AI_QUOTA"],
        [googleError(404, "models/x is not found"), "AI_MODEL_NOT_FOUND"],
        [googleError(400, "User location is not supported for the API use."), "AI_REGION"],
        [googleError(503, "The model is overloaded."), "AI_BUSY"],
        [new TypeError("fetch failed"), "AI_OFFLINE"],
        [googleError(400, "Something else"), "AI_FAILED"],
    ];
    for (const [error, code] of cases) assert.equal(toAiError(error).code, code);
    assert.equal(toAiError(cases[2][0]).detail, "Your project has been denied access.");
    assert.notEqual(toAiError(cases[0][0]).statusCode, 500);
});

test("retries when busy, then switches model", async () => {
    const busy = () => googleError(503, "overloaded");
    const retried = fakeClient([busy(), { text: "ok" }]);
    assert.equal((await generateContent(retried, {}, { retryDelayMs: 1 })).text, "ok");
    assert.equal(retried.requested[0], retried.requested[1]);

    const switched = fakeClient([busy(), busy(), { text: "ok" }]);
    await generateContent(switched, {}, { retryDelayMs: 1 });
    assert.equal(switched.requested.length, 3);
    assert.notEqual(switched.requested[2], switched.requested[0]);
});

test("a rejected key fails at once with the first error", async () => {
    const client = fakeClient([googleError(403, "blocked")]);
    await assert.rejects(generateContent(client, {}), { code: "AI_KEY_BLOCKED" });
    assert.equal(client.requested.length, 1);

    const limited = fakeClient([googleError(429, "quota"), googleError(404, "missing")]);
    await assert.rejects(generateContent(limited, {}), { code: "AI_QUOTA" });
});

test("keys never appear in logs, and other errors keep the default message", () => {
    assert.equal(redact("bad key AQ.Ab8RN6Kabcdefghijk used"), "bad key [key hidden] used");
    assert.equal(redact("AIzaSyA1234567890abc"), "[key hidden]");
    assert.equal(getAiUserMessage(new Error("db down"), "Try again."), "Try again.");
});

test("a quiz with too few questions gets the missing ones, and junk replies fail clearly", async () => {
    let next = 0;
    const drafts = (n) => ({ text: JSON.stringify(Array.from({ length: n }, () => {
        next += 1;
        return {
            question: `What is ${next} + 2?`, working: "add", calculation: `${next}+2`, answer: String(next + 2),
            wrongOptions: [String(next + 3), String(next + 4), String(next + 5)], explanation: `The sum is ${next + 2}.`,
        };
    })) });
    // "Not a list" makes the second check unavailable, so the server's own sums decide.
    const noCheck = { text: "{}" };
    try {
        __setAiForTests(fakeClient([drafts(4), noCheck, drafts(3), noCheck]));
        assert.equal((await generateQuiz("Percentages", "Medium", 5)).length, 5);
        __setAiForTests(fakeClient([{ text: "[]" }, { text: "oops" }, { text: "" }]));
        await assert.rejects(generateQuiz("Percentages", "Medium", 5), { code: "AI_BAD_RESPONSE", statusCode: 502 });
    } finally {
        __setAiForTests(undefined);
    }
});
