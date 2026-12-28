// The one question format every module uses. A question that fails these checks
// is never saved and never shown.
//
//   mcq      question, 4 different options, correctAnswer (0-3), explanation
//   written  question, expectedAnswer, keyPoints, explanation, followUps
//   hr       question, purpose, sampleAnswer, keyPoints, structure

const DIFFICULTIES = ["Easy", "Medium", "Hard"];
const isText = (value) => typeof value === "string" && value.trim().length > 0;
const isTextList = (value, min = 1) => Array.isArray(value) && value.length >= min && value.every(isText);

function hasFourOptions(options) {
    return isTextList(options, 4) && options.length === 4 && new Set(options.map((item) => item.trim())).size === 4;
}

function isValidMcq(item) {
    return Boolean(
        item && isText(item.question) && hasFourOptions(item.options) &&
        Number.isInteger(item.correctAnswer) && item.correctAnswer >= 0 && item.correctAnswer <= 3 &&
        isText(item.explanation) && DIFFICULTIES.includes(item.difficulty)
    );
}

function isValidWritten(item) {
    return Boolean(
        item && isText(item.question) && isText(item.expectedAnswer) && isTextList(item.keyPoints, 2) &&
        isText(item.explanation) && isTextList(item.followUps, 1) && DIFFICULTIES.includes(item.difficulty)
    );
}

function isValidHr(item) {
    return Boolean(
        item && isText(item.question) && isText(item.purpose) && isText(item.sampleAnswer) &&
        isTextList(item.keyPoints, 2) && isText(item.structure)
    );
}

const VALID = { mcq: isValidMcq, written: isValidWritten, hr: isValidHr };

// Throws if a set contains a question that couldn't be answered or marked.
function assertQuestions(questions, kindOf) {
    if (!Array.isArray(questions) || questions.length === 0) throw new Error("No questions were prepared.");
    const bad = questions.findIndex((item) => !VALID[typeof kindOf === "function" ? kindOf(item) : kindOf](item));
    if (bad !== -1) throw new Error(`Question ${bad + 1} is incomplete: ${JSON.stringify(questions[bad]).slice(0, 200)}`);
    return questions;
}

// Reads an option or question number from a request. Anything else (empty,
// null, text) is null, so it can never turn into option A by accident.
function readChoice(value, count = 4) {
    const number = typeof value === "number" ? value : /^\d{1,2}$/.test(String(value ?? "").trim()) ? Number(value) : NaN;
    return Number.isInteger(number) && number >= 0 && number < count ? number : null;
}

module.exports = { DIFFICULTIES, assertQuestions, hasFourOptions, isText, isTextList, isValidHr, isValidMcq, isValidWritten, readChoice };
