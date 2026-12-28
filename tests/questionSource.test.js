const test = require("node:test");
const assert = require("node:assert/strict");

const { __setAiForTests } = require("../utils/gemini");
const { prepareAptitude, prepareHr, prepareTechnical } = require("../utils/questionSource");
const { markHr, markMcq, markTechnical } = require("../utils/interviewMarking");
const { isValidHr, isValidMcq, isValidWritten } = require("../utils/questionFormat");

// A fake Gemini: `reply` gets the prompt and returns data, or throws.
const useAi = (reply) => __setAiForTests({ models: { generateContent: async ({ contents }) => ({ text: JSON.stringify(reply(contents)) }) } });
const googleError = (status) => Object.assign(new Error(`{"error":{"message":"status ${status}"}}`), { status });
const listIn = (prompt) => JSON.parse(prompt.slice(prompt.indexOf("\n[") + 1));
const quiet = console.error;
test.before(() => { console.error = () => {}; });
test.after(() => { console.error = quiet; __setAiForTests(undefined); });

const APTITUDE = { topic: "Percentages", difficulty: "Medium", questionType: "Mixed", count: 5 };
const TECH = { subject: "DBMS", difficulty: "Medium", count: 5 };
const HR = { category: "General HR", experienceLevel: "Fresher", count: 5 };

const written = (n) => ({
    question: `Explain database idea ${n}.`, expectedAnswer: `Answer ${n}.`, keyPoints: ["one", "two", "three"],
    explanation: "Because.", example: "", followUps: ["Why?", "How?"],
});

test("when the AI limit is reached, every module still gets a full, valid set", async () => {
    useAi(() => { throw googleError(429); });
    const quiz = await prepareAptitude(APTITUDE);
    assert.ok(quiz.questions.length === 5 && quiz.questions.every(isValidMcq));
    assert.match(quiz.notices[0], /limit has been reached.*question bank/);

    const mixed = await prepareTechnical({ ...TECH, format: "mixed" });
    assert.deepEqual(mixed.questions.map((item) => item.type), ["mcq", "mcq", "mcq", "written", "written"]);
    assert.ok(mixed.questions.every((item) => (item.type === "mcq" ? isValidMcq(item) : isValidWritten(item)) && item.source === "bank" && item.topic === "DBMS"));

    const hr = await prepareHr(HR);
    assert.ok(hr.questions.length === 5 && hr.questions.every(isValidHr));
    assert.match(hr.notices[0], /question bank/);
});

test("technical answers that fail the AI's own review are replaced from the bank", async () => {
    useAi((prompt) => (prompt.includes("checking technical interview material")
        ? listIn(prompt).map(({ id }) => ({ id, reasoning: "", correct: id !== 1 }))
        : [1, 2, 3, 4, 5].map(written)));
    const { questions, notices } = await prepareTechnical({ ...TECH, format: "written" });
    assert.equal(questions.length, 5);
    assert.equal(questions.filter((item) => item.source === "ai").length, 4);
    assert.ok(!questions.some((item) => item.question.includes("idea 2")));
    assert.match(notices[0], /1 question was added/);
});

test("incomplete AI questions are never used", async () => {
    useAi((prompt) => (prompt.includes("HR interview questions")
        ? [{ question: "Q1?", purpose: "p", keyPoints: ["a", "b", "c"], structure: "s", sampleAnswer: "" }, { question: "Q2?" }]
        : [{ question: "What is a key?" }]));
    assert.ok((await prepareHr(HR)).questions.every((item) => item.source === "bank" && isValidHr(item)));
    assert.ok((await prepareTechnical({ ...TECH, format: "written" })).questions.every((item) => item.source === "bank"));
    assert.ok((await prepareTechnical({ ...TECH, format: "mcq" })).questions.every(isValidMcq));
    assert.ok((await prepareAptitude(APTITUDE)).questions.every(isValidMcq));
});

const techItem = (userAnswer) => ({
    question: "What is a primary key?", expectedAnswer: "A column that identifies each row and can't be null.",
    keyPoints: ["Identifies each row", "Must be unique", "Can't be null"], userAnswer,
});

test("AI marks go to the right answers, even in another order", async () => {
    useAi((prompt) => listIn(prompt).map(({ id, userAnswer }) => ({ id, score: userAnswer === "good" ? 9 : 2, feedback: `for ${userAnswer}`, improvedAnswer: "better" })).reverse());
    const items = [techItem("good"), techItem(""), techItem("bad")];
    assert.equal(await markTechnical({ subject: "DBMS" }, items), "");
    assert.deepEqual(items.map((item) => item.score), [9, 0, 2]);
    assert.deepEqual(items.map((item) => item.evaluation), ["ai", "none", "ai"]);
    assert.equal(items[0].feedback, "for good");
});

test("without AI, answers get an honest basic check", async () => {
    useAi(() => { throw googleError(503); });
    const items = [techItem("It identifies each row, its values are unique and it is never null."), techItem("asdf qwer"), techItem("")];
    const notice = await markTechnical({ subject: "DBMS" }, items);
    assert.match(notice, /basic check instead of AI feedback/);
    assert.ok(items[0].score >= 9 && items[1].score === 0 && items[2].score === 0, JSON.stringify(items.map((item) => item.score)));
    assert.equal(items[0].evaluation, "basic");
    assert.match(items[1].feedback, /couldn't find/);

    const hr = (userAnswer) => ({ starExample: { situation: "x" }, question: "q", sampleAnswer: "sample", structure: "s", keyPoints: ["a point"], userAnswer });
    const long = "I led a team of four during our final project. When the database failed two days before the review, I listed the parts we needed, shared the work and told our guide early. I fixed the login myself, and we tested it together that evening. As a result, we finished on time, and I learned to test backups every week.";
    const answers = [hr(long), hr("I am good"), hr("")];
    assert.match(await markHr({ experienceLevel: "Fresher" }, answers), /basic check/);
    assert.ok(answers[0].score >= 9 && answers[1].score <= 2 && answers[2].score === 0, JSON.stringify(answers.map((item) => item.score)));
});

test("multiple choice is marked from the answer key", () => {
    const mark = (selectedAnswer) => { const item = { selectedAnswer, correctAnswer: 0 }; markMcq(item); return [item.score, item.evaluation]; };
    assert.deepEqual([mark(0), mark(1), mark(undefined), mark(null)], [[10, "key"], [0, "key"], [0, "none"], [0, "none"]]);
});
