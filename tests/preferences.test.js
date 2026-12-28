const test = require("node:test");
const assert = require("node:assert/strict");
const { DEFAULT_PREFERENCES, sanitizePreferences } = require("../utils/preferences.js");
const { getOptionsCatalog } = require("../utils/practiceOptions.js");

test("keeps valid preferences and ignores unknown keys", () => {
    const result = sanitizePreferences({
        language: "Java",
        difficulty: "Hard",
        modules: ["coding", "hr", "coding"],
        timeLimit: "30",
        showHints: false,
        isAdmin: true,
    });

    assert.equal(result.language, "Java");
    assert.equal(result.difficulty, "Hard");
    assert.deepEqual(result.modules, ["coding", "hr"]);
    assert.equal(result.timeLimit, 30);
    assert.equal(result.showHints, false);
    assert.equal("isAdmin" in result, false);
});

test("falls back to the current value for invalid input", () => {
    const current = { ...DEFAULT_PREFERENCES, language: "C++" };
    const result = sanitizePreferences(
        { language: "Rust", difficulty: "Impossible", codingQuestions: 4, modules: ["chess"], reduceMotion: "yes" },
        current
    );

    assert.equal(result.language, "C++");
    assert.equal(result.difficulty, DEFAULT_PREFERENCES.difficulty);
    assert.equal(result.codingQuestions, DEFAULT_PREFERENCES.codingQuestions);
    assert.deepEqual(result.modules, DEFAULT_PREFERENCES.modules);
    assert.equal(result.reduceMotion, false);
});

test("the options catalog offers the five required coding languages", () => {
    const catalog = getOptionsCatalog();
    assert.deepEqual(catalog.coding.languages, ["Python", "C", "C++", "Java", "JavaScript"]);
    assert.deepEqual(catalog.difficulties, ["Easy", "Medium", "Hard"]);
    assert.ok(catalog.aptitude.categories.length >= 3);
    assert.ok(catalog.interview.modes.some((mode) => mode.value === "mock"));
});
