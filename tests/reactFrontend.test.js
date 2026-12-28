const { afterEach, test } = require("node:test");
const assert = require("node:assert/strict");
const { getReactUrl } = require("../utils/reactFrontend");

const originalFrontendOrigin = process.env.FRONTEND_ORIGIN;

afterEach(() => {
    if (originalFrontendOrigin === undefined) {
        delete process.env.FRONTEND_ORIGIN;
    } else {
        process.env.FRONTEND_ORIGIN = originalFrontendOrigin;
    }
});

test("uses the Vite origin by default", () => {
    delete process.env.FRONTEND_ORIGIN;

    assert.equal(getReactUrl("/explore"), "http://localhost:5173/explore");
});

test("hands paths off to the configured React origin", () => {
    process.env.FRONTEND_ORIGIN = "https://prepai.example/app/";

    assert.equal(
        getReactUrl("/interview/hr/123"),
        "https://prepai.example/interview/hr/123"
    );
});

test("does not allow redirect paths to leave the React origin", () => {
    process.env.FRONTEND_ORIGIN = "http://localhost:5173";

    assert.equal(getReactUrl("//example.com"), "http://localhost:5173/");
    assert.equal(getReactUrl("/\\example.com"), "http://localhost:5173/");
    assert.equal(getReactUrl("https://example.com"), "http://localhost:5173/");
});

test("rejects a non-HTTP frontend origin", () => {
    process.env.FRONTEND_ORIGIN = "javascript:alert(1)";

    assert.throws(
        () => getReactUrl("/"),
        /FRONTEND_ORIGIN must use HTTP or HTTPS/
    );
});
