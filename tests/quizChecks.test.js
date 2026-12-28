const test = require("node:test");
const assert = require("node:assert/strict");

const { calculate, readNumber, answerMatchesSum, buildQuestion } = require("../utils/quizChecks");
const { generateQuiz, __setAiForTests } = require("../utils/gemini");

// The question a learner reported: 80 + 180 + 150 = 410 of 1000, so 41%.
const REPORTED = "Company ABC has three departments: Sales - 200 employees, 40% female; Marketing - 300 employees, 60% female; IT - 500 employees, 30% female. What is the overall percentage of female employees in the company?";
const SUM = "(200*0.4 + 300*0.6 + 500*0.3) / (200 + 300 + 500) * 100";

const draft = (over = {}) => ({
    question: REPORTED,
    working: "80 + 180 + 150 = 410; 410 / 1000 = 41%",
    calculation: SUM,
    answer: "41%",
    wrongOptions: ["40%", "42%", "45%"],
    explanation: "Women: 80 + 180 + 150 = 410 out of 1000 employees, which is 41%.",
    ...over,
});

test("calculator handles placement-style sums and nothing else", () => {
    assert.ok(Math.abs(calculate(SUM) - 41) < 1e-9);
    assert.equal(calculate("2^3^2"), 512);
    assert.equal(calculate("-2^2"), -4);
    assert.equal(calculate("5!/(3!*2!)"), 10);
    assert.equal(calculate("sqrt(144) - 2"), 10);
    assert.equal(calculate("1,200 × 5 ÷ 100"), 60);
    assert.equal(calculate("2(3)"), null);
    assert.equal(calculate("1/0"), null);
    for (const text of ["", null, "process.exit()", "x+1", "2+", "(1+2", "constructor"]) assert.equal(calculate(text), null);
});

test("answers are read as one number, or not at all", () => {
    assert.equal(readNumber("Rs. 1,200").value, 1200);
    assert.equal(readNumber("Rs. 1,20,000").value, 120000);
    assert.equal(readNumber("3/8").value, 0.375);
    assert.ok(Math.abs(readNumber("3 3/7 days").value - 24 / 7) < 1e-9);
    assert.equal(readNumber("-5").value, -5);
    for (const text of ["5:3", "2 hours 30 minutes", "Uncle", ""]) assert.equal(readNumber(text), null);
});

test("an answer must equal the sum, not just be close", () => {
    assert.equal(answerMatchesSum(SUM, "41%"), true);
    assert.equal(answerMatchesSum(SUM, "42%"), false);
    assert.equal(answerMatchesSum("0.41", "41%"), true);
    assert.equal(answerMatchesSum("100/3", "33.33%"), true);
    assert.equal(answerMatchesSum("100/3", "33%"), false);
    assert.equal(answerMatchesSum("100/3", "33%", "Find the approximate percentage"), true);
    assert.equal(answerMatchesSum("", "Uncle"), null);
});

test("the correct answer is always one of the four options", () => {
    for (let position = 0; position < 4; position += 1) {
        const { question, sumChecked } = buildQuestion(draft(), () => position);
        assert.equal(question.options.length, 4);
        assert.equal(question.correctAnswer, position);
        assert.equal(question.options[position], "41%");
        assert.equal(sumChecked, true);
    }
});

test("bad drafts are refused", () => {
    assert.equal(buildQuestion(draft({ answer: "42%", wrongOptions: ["40%", "45%", "38%"] })), null, "wrong answer");
    assert.equal(buildQuestion(draft({ wrongOptions: ["41 %", "42%", "45%"] })), null, "answer listed twice");
    assert.equal(buildQuestion(draft({ wrongOptions: ["40%", "42%"] })), null, "too few options");
    assert.equal(buildQuestion(draft({ wrongOptions: ["40%", "42%", "None of these"] })), null);
    assert.equal(buildQuestion(draft({ explanation: "So option B is right." })), null);
    assert.equal(buildQuestion(draft({ explanation: "Wait, that gives 43%." })), null);
    assert.equal(buildQuestion(draft({ explanation: " " })), null);
    assert.ok(buildQuestion(draft({ question: `${REPORTED} (The waiting time doesn't matter.)` })), "ordinary words are fine");
    assert.equal(buildQuestion(draft({ explanation: "410 out of 1000 is 40%." })), null, "explanation disagrees");
    assert.equal(buildQuestion(null), null);
});

// ------------------------------------------------------- the whole pipeline
const sumDraft = (n, over = {}) => ({
    question: `What is ${n} + 10?`, working: "add", calculation: `${n}+10`, answer: String(n + 10),
    wrongOptions: [String(n + 11), String(n + 12), String(n + 13)], explanation: `${n} + 10 = ${n + 10}.`, ...over,
});

// A fake Gemini: `write` makes the drafts, `solve` answers the second check.
function fakeAi(write, solve) {
    const calls = { write: 0, solve: 0, prompts: [] };
    __setAiForTests({
        models: {
            async generateContent({ contents }) {
                if (contents.includes("Solve these multiple-choice")) {
                    calls.solve += 1;
                    const list = JSON.parse(contents.slice(contents.lastIndexOf("\n[")));
                    assert.ok(list.every((item) => !("correctAnswer" in item)), "the checker isn't told the answer");
                    return { text: JSON.stringify(solve(list)) };
                }
                calls.write += 1;
                calls.prompts.push(contents);
                return { text: JSON.stringify(write(Number(contents.match(/exactly (\d+)/)[1]), calls.write)) };
            },
        },
    });
    return calls;
}
const solveSums = (list) => list.map(({ id, question, options }) => {
    const n = Number(question.match(/is (\d+)/)?.[1]);
    return { id, working: "", answerIndex: options.indexOf(String(n + 10)) };
});
const many = (count, start) => Array.from({ length: count }, (_, i) => sumDraft(start + i));

test.after(() => __setAiForTests(undefined));

test("a normal quiz needs two requests and has verified answers", async () => {
    const calls = fakeAi((count) => many(count, 100), solveSums);
    const quiz = await generateQuiz("Percentages", "Medium", 5);
    assert.equal(quiz.length, 5);
    assert.deepEqual([calls.write, calls.solve], [1, 1]);
    for (const item of quiz) {
        const n = Number(item.question.match(/is (\d+)/)[1]);
        assert.equal(item.options[item.correctAnswer], String(n + 10));
        assert.deepEqual(Object.keys(item).sort(), ["correctAnswer", "difficulty", "explanation", "options", "question", "source"]);
    }
});

test("the reported question never reaches a learner", async () => {
    fakeAi((count, call) => (call === 1
        ? [draft({ answer: "42%", wrongOptions: ["40%", "45%", "38%"] }), ...many(count - 1, 100)]
        : many(count, 500)), solveSums);
    const quiz = await generateQuiz("Percentages", "Medium", 5);
    assert.equal(quiz.length, 5);
    assert.ok(quiz.every((item) => item.question !== REPORTED));
});

test("questions the second check disagrees with are replaced", async () => {
    const word = (n) => sumDraft(n, { calculation: "" });
    const calls = fakeAi(
        (count, call) => Array.from({ length: count }, (_, i) => word(call * 100 + i)),
        (list) => solveSums(list).map((item, i) => (/is 1\d\d/.test(list[i].question) && i < 4 ? { ...item, answerIndex: -1 } : item))
    );
    const quiz = await generateQuiz("Averages", "Easy", 5);
    assert.equal(quiz.length, 5);
    assert.equal(calls.write, 2);
    assert.match(calls.prompts[1], /Do not reuse these questions/);
});

test("if nothing passes, the learner gets a clear error instead of a bad quiz", async () => {
    fakeAi((count) => many(count, 100), (list) => list.map(({ id }) => ({ id, working: "", answerIndex: -1 })));
    await assert.rejects(generateQuiz("Averages", "Easy", 5), { code: "AI_UNVERIFIED", statusCode: 502 });
});

test("if the second check is unavailable, only questions with a confirmed sum are used", async () => {
    fakeAi((count) => [sumDraft(1, { calculation: "", question: "Unconfirmed?" }), ...many(count - 1, 100)], () => "not a list");
    const quiz = await generateQuiz("Averages", "Easy", 5);
    assert.equal(quiz.length, 5);
    assert.ok(quiz.every((item) => item.question !== "Unconfirmed?"));
});
