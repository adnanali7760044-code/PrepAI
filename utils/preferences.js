const {
    APTITUDE_COUNTS,
    CODING_COUNTS,
    CODING_LANGUAGES,
    DIFFICULTIES,
    INTERVIEW_DURATIONS,
    LEARNING_MODULES,
    TIME_LIMITS,
} = require("./practiceOptions");

const DEFAULT_PREFERENCES = Object.freeze({
    language: "Python",
    difficulty: "Medium",
    modules: ["aptitude", "coding", "technical", "hr"],
    practiceMode: "practice",
    aptitudeQuestions: 10,
    codingQuestions: 3,
    timeLimit: 0,
    interviewDuration: 20,
    showHints: true,
    reduceMotion: false,
});

const MODULE_VALUES = LEARNING_MODULES.map((module) => module.value);

// Returns a complete, valid preferences object. Unknown keys are dropped and
// invalid values fall back to the current (or default) value.
function sanitizePreferences(input = {}, current = DEFAULT_PREFERENCES) {
    const base = { ...DEFAULT_PREFERENCES, ...(current || {}) };
    const next = { ...base };
    const source = input && typeof input === "object" ? input : {};

    const pick = (key, allowed) => {
        if (source[key] === undefined) return;
        if (allowed.includes(source[key])) next[key] = source[key];
    };
    const pickNumber = (key, allowed) => {
        if (source[key] === undefined) return;
        const value = Number(source[key]);
        if (allowed.includes(value)) next[key] = value;
    };
    const pickBoolean = (key) => {
        if (typeof source[key] === "boolean") next[key] = source[key];
    };

    pick("language", CODING_LANGUAGES);
    pick("difficulty", DIFFICULTIES);
    pick("practiceMode", ["practice", "test"]);
    pickNumber("aptitudeQuestions", APTITUDE_COUNTS);
    pickNumber("codingQuestions", CODING_COUNTS);
    pickNumber("timeLimit", TIME_LIMITS);
    pickNumber("interviewDuration", INTERVIEW_DURATIONS);
    pickBoolean("showHints");
    pickBoolean("reduceMotion");

    if (Array.isArray(source.modules)) {
        const modules = [...new Set(source.modules)].filter((value) =>
            MODULE_VALUES.includes(value)
        );
        if (modules.length) next.modules = modules;
    }

    return next;
}

function getUserPreferences(user) {
    const stored = user?.preferences?.toObject
        ? user.preferences.toObject()
        : user?.preferences;
    return sanitizePreferences(stored || {}, DEFAULT_PREFERENCES);
}

module.exports = {
    DEFAULT_PREFERENCES,
    getUserPreferences,
    sanitizePreferences,
};
