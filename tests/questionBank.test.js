const test = require("node:test");
const assert = require("node:assert/strict");

const { pickAptitude } = require("../utils/aptitudeBank");
const { SUBJECTS, HR, pickHr, pickTechnical } = require("../utils/interviewBank");
const { isValidHr, isValidMcq, isValidWritten, readChoice } = require("../utils/questionFormat");
const { APTITUDE_TOPICS, DIFFICULTIES, EXPERIENCE_LEVELS, HR_CATEGORIES, TECHNICAL_SUBJECTS } = require("../utils/practiceOptions");

const unique = (items) => new Set(items).size === items.length;

test("every aptitude topic and level gives 20 complete questions", () => {
    for (const topic of APTITUDE_TOPICS) for (const difficulty of DIFFICULTIES) {
        const { questions, notices } = pickAptitude({ topic, difficulty, count: 20 });
        assert.equal(questions.length, 20, `${topic} ${difficulty}`);
        assert.ok(questions.every(isValidMcq), `${topic} ${difficulty}`);
        assert.ok(questions.every((item) => /^Step 1: /.test(item.explanation)), `${topic}: step-by-step explanation`);
        assert.equal(questions.every((item) => item.difficulty === difficulty), notices.length === 0, "other levels are announced");
    }
});

test("every technical subject has written and multiple-choice questions", () => {
    for (const subject of TECHNICAL_SUBJECTS) for (const difficulty of DIFFICULTIES) {
        for (const format of ["written", "mcq", "mixed"]) {
            const { questions } = pickTechnical({ subject, difficulty, format, count: 10 });
            assert.equal(questions.length, 10, `${subject} ${format}`);
            assert.ok(unique(questions.map((item) => item.question)), `${subject} ${format} repeats a question`);
            for (const item of questions) assert.ok(item.type === "mcq" ? isValidMcq(item) : isValidWritten(item), item.question);
            if (subject !== "General Technical") assert.ok(questions.every((item) => item.topic === subject), "never from another subject");
        }
    }
});

test("mixing the options keeps the right answer", () => {
    for (const [subject, { mcq }] of Object.entries(SUBJECTS)) {
        const key = new Map(mcq.map((row) => [row[1], row[2]]));
        for (const item of pickTechnical({ subject, difficulty: "Medium", format: "mcq", count: 10 }).questions) {
            assert.equal(item.options[item.correctAnswer], key.get(item.question));
        }
    }
});

test("every HR category and level has complete questions", () => {
    for (const category of HR_CATEGORIES) for (const experienceLevel of EXPERIENCE_LEVELS) {
        const { questions } = pickHr({ category, experienceLevel, count: 10 });
        assert.equal(questions.length, 10);
        assert.ok(unique(questions.map((item) => item.question)));
        assert.ok(questions.every(isValidHr));
        assert.ok(questions.slice(0, 8).every((item) => item.category === category));
    }
    assert.ok(HR.filter((item) => item.category === "Behavioural (STAR)").every((item) => item.starExample));
});

test("recent questions aren't repeated while others are left", () => {
    const first = pickTechnical({ subject: "DBMS", difficulty: "Medium", format: "mcq", count: 5 }).questions.map((item) => item.question);
    const second = pickTechnical({ subject: "DBMS", difficulty: "Medium", format: "mcq", count: 5, exclude: first }).questions;
    assert.ok(second.every((item) => !first.includes(item.question)));
});

test("an empty or odd answer never counts as option A", () => {
    for (const value of ["", null, undefined, " ", "A", -1, 4, 1.5, [], {}, true]) assert.equal(readChoice(value), null);
    assert.equal(readChoice(0), 0);
    assert.equal(readChoice("3"), 3);
});
