// Marks interview answers. Multiple choice uses the saved answer key. Written
// answers go to the AI; if it isn't available, a clearly labelled basic check
// is used, and the learner can ask for AI feedback later.

const { evaluateHRAnswers, evaluateTechnicalAnswers } = require("./gemini");
const { checkHrAnswer, checkTechnicalAnswer } = require("./basicFeedback");
const { reasonFor } = require("./questionSource");
const { logAiError } = require("./aiErrors");

const NOT_ANSWERED = "You didn't answer this question. Read the model answer, then try writing it in your own words.";
const roundTotal = (questions) => Math.round(questions.reduce((sum, item) => sum + (item.score || 0), 0) * 10) / 10;

// Marks every item that has a userAnswer. `askAi` gets those items and returns
// one evaluation each; `basicCheck` marks one item without AI.
async function markWritten(items, askAi, basicCheck) {
    const answered = items.filter((item) => item.userAnswer.trim());
    let results = null;
    let notice = "";

    if (answered.length) {
        try {
            results = await askAi(answered);
        } catch (error) {
            logAiError("Answer evaluation", error);
            notice = `${reasonFor(error)}, so your answers got a basic check instead of AI feedback. It looks for key points and structure, and can't judge meaning, so treat the score as a rough guide.`;
        }
    }

    for (const item of items) {
        const at = answered.indexOf(item);
        const result = at === -1 ? { score: 0, feedback: NOT_ANSWERED, improvedAnswer: "" } : results ? results[at] : basicCheck(item);
        item.score = result.score;
        item.feedback = result.feedback;
        item.improvedAnswer = result.improvedAnswer;
        item.evaluation = at === -1 ? "none" : results ? "ai" : "basic";
    }
    return notice;
}

function markTechnical(interview, items) {
    return markWritten(
        items,
        (answered) => evaluateTechnicalAnswers(interview.subject, answered.map((item) => ({
            question: item.question,
            expectedAnswer: item.expectedAnswer,
            keyPoints: [...item.keyPoints],
            userAnswer: item.userAnswer,
        }))),
        checkTechnicalAnswer
    );
}

function markHr(interview, items) {
    return markWritten(
        items,
        (answered) => evaluateHRAnswers(answered.map((item) => ({
            question: item.question,
            keyPoints: [...item.keyPoints],
            answer: item.userAnswer,
        })), interview.experienceLevel),
        (item) => checkHrAnswer({ answer: item.userAnswer, sampleAnswer: item.sampleAnswer, structure: item.structure, keyPoints: [...item.keyPoints], behavioural: Boolean(item.starExample?.situation) })
    );
}

function markMcq(question) {
    const correct = question.selectedAnswer !== undefined && question.selectedAnswer !== null && question.selectedAnswer === question.correctAnswer;
    question.score = correct ? 10 : 0;
    question.evaluation = question.selectedAnswer === undefined || question.selectedAnswer === null ? "none" : "key";
    return correct;
}

module.exports = { markHr, markMcq, markTechnical, roundTotal };
