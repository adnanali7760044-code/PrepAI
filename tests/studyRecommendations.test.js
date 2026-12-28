const test = require("node:test");
const assert = require("node:assert/strict");
const { generateStudyRecommendations } = require("../utils/studyRecommendations.js");

const createPlan = () => ({
    summary: "Build a steady placement preparation routine.",
    recommendations: ["Aptitude", "Coding", "Technical Interview", "HR Interview", "Overall Preparation"].map((topic) => ({
        topic,
        priority: "Medium",
        reason: "Practice consistently.",
        action: "Complete one focused practice activity.",
        duration: "30 minutes",
    })),
});

function createAiClient(responseText, onRequest = () => {}) {
    return {
        models: {
            generateContent: async (request) => {
                onRequest(request);
                return { text: responseText };
            },
        },
    };
}

test("generates a plan using completed quiz performance", async () => {
    const plan = createPlan();
    const quizResults = [
        { status: "completed", topic: "Algebra", totalQuestions: 10, score: 6 },
        { status: "inProgress", topic: "Geometry", totalQuestions: 10, score: 9 },
    ];
    let prompt;
    const result = await generateStudyRecommendations(
        quizResults,
        createAiClient(JSON.stringify(plan), (request) => {
            prompt = request.contents;
        })
    );

    assert.deepEqual(result, plan);
    assert.match(prompt, /"accuracy": 60/);
    assert.match(prompt, /"topic": "Algebra"/);
    assert.doesNotMatch(prompt, /Geometry/);
});

test("rejects a plan with malformed recommendations", async () => {
    const plan = createPlan();
    plan.recommendations[0].priority = "Urgent";

    await assert.rejects(
        generateStudyRecommendations([], createAiClient(JSON.stringify(plan))),
        { message: "AI returned an invalid study plan." }
    );
});

test("rejects malformed JSON from the AI service", async () => {
    await assert.rejects(
        generateStudyRecommendations([], createAiClient("not json")),
        SyntaxError
    );
});
