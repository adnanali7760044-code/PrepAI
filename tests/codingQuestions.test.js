const test = require("node:test");
const assert = require("node:assert/strict");

const BANK = require("../data/codingQuestionBank.js");
const { pickFromBank } = require("../utils/questionBank.js");
const gemini = require("../utils/gemini.js");
const { CODING_TOPICS } = require("../utils/practiceOptions.js");

test("every bank problem is complete and has visible and hidden tests", () => {
    const ids = new Set();
    for (const problem of BANK) {
        assert.ok(!ids.has(problem.id), `duplicate id ${problem.id}`);
        ids.add(problem.id);
        for (const key of ["title", "description", "inputFormat", "outputFormat", "solution", "approach"]) {
            assert.ok(problem[key] && problem[key].trim(), `${problem.id} is missing ${key}`);
        }
        assert.ok(["Easy", "Medium", "Hard"].includes(problem.difficulty));
        assert.ok(CODING_TOPICS.includes(problem.topic), `${problem.id} has an unknown topic`);
        assert.ok(problem.samples.length >= 1 && problem.samples.every((s) => s.explanation));
        assert.ok(problem.testCases.some((t) => !t.hidden), `${problem.id} has no visible test`);
        assert.ok(problem.testCases.filter((t) => t.hidden).length >= 3, `${problem.id} needs 3+ hidden tests`);
    }
});

test("every coding topic has bank problems", () => {
    for (const topic of CODING_TOPICS) {
        assert.ok(BANK.some((problem) => problem.topic === topic), topic);
    }
});

test("bank picks never repeat a problem in one set and prefer the chosen difficulty", () => {
    for (let run = 0; run < 20; run++) {
        const { problems } = pickFromBank({ topic: "Arrays", difficulty: "Easy", category: "Fundamentals", count: 3 });
        const titles = problems.map((p) => p.title);
        assert.equal(new Set(titles).size, titles.length);
        assert.equal(problems[0].difficulty, "Easy");
    }
});

test("bank says honestly when it has fewer problems than requested", () => {
    const { problems, notices } = pickFromBank({ topic: "Strings", difficulty: "Hard", category: "Fundamentals", count: 10 });
    const available = BANK.filter((p) => p.topic === "Strings").length;
    assert.equal(problems.length, available);
    assert.ok(notices.some((n) => n.includes(`so this set has ${available} instead of 10`)));
});

test("recently seen problems are used last", () => {
    const all = BANK.filter((p) => p.topic === "Hashing").map((p) => p.title);
    const seen = all.slice(0, all.length - 1);
    const { problems } = pickFromBank({ topic: "Hashing", difficulty: "Medium", category: "Fundamentals", count: 1, excludeTitles: seen });
    assert.equal(problems[0].title, all[all.length - 1]);
});

const validProblem = (title) => ({
    title,
    difficulty: "Easy",
    description: "Add two numbers.",
    inputFormat: "Two integers a and b.",
    outputFormat: "Their sum.",
    constraints: ["1 <= a, b <= 100"],
    sampleInput: "2 3\n",
    sampleOutput: "5",
    sampleExplanation: "2 + 3 = 5.",
    testCases: [{ input: "1 1\n", output: "2" }, { input: "10 5\n", output: "15" }, { input: "100 100\n", output: "200" }],
    solution: "a, b = map(int, input().split())\nprint(a + b)",
    referenceSolutionPython: "a, b = map(int, input().split())\nprint(a + b)",
    approach: "Read both numbers and print the sum.",
});

test("generated problems missing tests or fields are rejected", () => {
    assert.ok(gemini.cleanGeneratedProblem(validProblem("Sum"), "Easy"));
    assert.equal(gemini.cleanGeneratedProblem({ ...validProblem("Sum"), testCases: [{ input: "1 1", output: "2" }] }, "Easy"), null);
    assert.equal(gemini.cleanGeneratedProblem({ ...validProblem("Sum"), sampleExplanation: "" }, "Easy"), null);
});

test("AI generation drops duplicates and titles the learner already has", async () => {
    let prompt = "";
    gemini.__setAiForTests({
        models: {
            generateContent: async ({ contents, config }) => {
                prompt = contents;
                assert.ok(config.responseJsonSchema, "uses structured output");
                return { text: JSON.stringify([validProblem("Sum Two"), validProblem("Sum Two"), validProblem("Old Problem"), validProblem("Sum Three")]) };
            },
        },
    });
    try {
        const problems = await gemini.generateCodingProblem("Arrays", "Easy", "Java", 3, {
            category: "Fundamentals",
            avoidTitles: ["Old Problem"],
        });
        assert.deepEqual(problems.map((p) => p.title), ["Sum Two", "Sum Three"]);
        assert.match(prompt, /Old Problem/);
        assert.match(prompt, /public class named Main/);
    } finally {
        gemini.__setAiForTests(undefined);
    }
});
