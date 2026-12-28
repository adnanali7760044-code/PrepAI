const test = require("node:test");
const assert = require("node:assert/strict");
const { getAi } = require("../utils/gemini.js");

test("Gemini client is initialized lazily and reports missing configuration", () => {
    const originalKey = process.env.GEMINI_API_KEY;

    try {
        delete process.env.GEMINI_API_KEY;
        assert.throws(
            () => getAi(),
            {
                code: "AI_NOT_CONFIGURED",
                message: /GEMINI_API_KEY is missing/,
            }
        );
    } finally {
        if (originalKey === undefined) {
            delete process.env.GEMINI_API_KEY;
        } else {
            process.env.GEMINI_API_KEY = originalKey;
        }
    }
});
