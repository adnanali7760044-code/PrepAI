const test = require("node:test");
const assert = require("node:assert/strict");
const {
    ALLOWED_LEVELS,
    ALLOWED_QUESTION_COUNTS,
    getSubmittedAnswer,
    isApiRequest,
    serializeInterview,
    summarizeInterview,
} = require("../utils/hrInterviewApi.js");

test("HR interview API exposes its supported setup options", () => {
    assert.deepEqual(ALLOWED_LEVELS, [
        "Fresher",
        "Internship",
        "Experienced",
    ]);
    assert.deepEqual(ALLOWED_QUESTION_COUNTS, [3, 5, 7, 10]);
});

test("HR interview serialization hides answers until the interview is completed", () => {
    const interview = {
        status: "inProgress",
        questions: [
            {
                question: "Tell me about yourself.",
                sampleAnswer: "A private reference answer",
                userAnswer: "A draft answer",
                score: 0,
                feedback: "",
                improvedAnswer: "",
            },
        ],
    };

    const hidden = JSON.stringify(serializeInterview(interview));
    assert.match(hidden, /Tell me about yourself/);
    assert.doesNotMatch(hidden, /private reference|draft answer|feedback|score":/);

    interview.status = "completed";
    assert.equal(
        serializeInterview(interview).questions[0].sampleAnswer,
        "A private reference answer"
    );
    assert.equal(
        serializeInterview(interview).questions[0].userAnswer,
        "A draft answer"
    );
});

test("HR interview helpers clean up submitted answers", () => {
    assert.equal(getSubmittedAnswer(["  answer  "], 0), "answer");
    assert.equal(getSubmittedAnswer({ 0: " answer " }, 0), "answer");
    assert.equal(getSubmittedAnswer([], 0), "");
    assert.equal(
        getSubmittedAnswer({ 0: "x".repeat(5001) }, 0).length,
        5000
    );
});

test("HR interview API detection uses the mounted API route", () => {
    assert.equal(isApiRequest({ originalUrl: "/api/hr-interview/history" }), true);
    assert.equal(isApiRequest({ originalUrl: "/hr-interview/history" }), false);
});

test("HR history responses contain summaries without interview answers", () => {
    const summary = summarizeInterview({
        _id: "interview-id",
        experienceLevel: "Fresher",
        totalQuestions: 5,
        totalScore: 32,
        status: "completed",
        startedAt: new Date("2025-01-01"),
        completedAt: new Date("2025-01-02"),
        createdAt: new Date("2025-01-01"),
        questions: [{ userAnswer: "private" }],
    });

    assert.equal(summary._id, "interview-id");
    assert.equal(Object.hasOwn(summary, "questions"), false);
});
