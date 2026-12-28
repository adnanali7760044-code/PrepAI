// Prepares every quiz and interview set: AI questions first, and the checked
// question bank for whatever the AI couldn't supply. The learner is always told
// where the questions came from.

const {
    collectAptitude,
    collectTechnicalMcqs,
    generateHRQuestions,
    generateTechnicalQuestions,
} = require("./gemini");
const { pickAptitude } = require("./aptitudeBank");
const { pickHr, pickTechnical, splitFormat } = require("./interviewBank");
const { assertQuestions } = require("./questionFormat");
const { logAiError, toAiError } = require("./aiErrors");

const REASONS = {
    AI_NOT_CONFIGURED: "AI isn't set up on this server",
    AI_KEY_INVALID: "Google rejected the AI key",
    AI_KEY_BLOCKED: "Google blocked the AI key",
    AI_QUOTA: "The AI limit has been reached for now",
    AI_MODEL_NOT_FOUND: "The AI model isn't available for this key",
    AI_REGION: "The AI isn't available for this account or location",
    AI_BUSY: "The AI service is busy right now",
    AI_OFFLINE: "The server couldn't reach the AI service",
};
const reasonFor = (error) => REASONS[toAiError(error).code] || "The AI couldn't write enough checked questions this time";

// Runs an AI request. A failure becomes `error`, so the bank can take over.
async function fromAi(task) {
    try {
        const result = await task();
        const questions = Array.isArray(result) ? result : result.questions;
        return { questions, error: Array.isArray(result) ? null : result.error };
    } catch (error) {
        return { questions: [], error };
    }
}

// Joins AI questions with bank questions and explains the mix.
function combine(ai, bank, error) {
    const notices = [];
    if (bank.questions.length && !ai.length) {
        notices.push(`${reasonFor(error)}, so these questions come from PrepAI's checked question bank.`);
    } else if (bank.questions.length) {
        const n = bank.questions.length;
        notices.push(`${n} question${n === 1 ? " was" : "s were"} added from PrepAI's checked question bank to complete the set.`);
    }
    return { questions: [...ai, ...bank.questions], notices: [...notices, ...bank.notices] };
}
const NONE = { questions: [], notices: [] };

async function prepareAptitude({ topic, difficulty, questionType, count, exclude = [] }) {
    const ai = await fromAi(() => collectAptitude(topic, difficulty, count, { questionType, avoid: exclude }));
    if (ai.error) logAiError("Aptitude question generation", ai.error);

    const missing = count - ai.questions.length;
    const bank = missing > 0
        ? pickAptitude({ topic, difficulty, questionType, count: missing, exclude: [...exclude, ...ai.questions.map((item) => item.question)] })
        : NONE;
    const result = combine(ai.questions, bank, ai.error);
    assertQuestions(result.questions, "mcq");
    return result;
}

async function prepareTechnical({ subject, difficulty, format, count, role, company, exclude = [] }) {
    const want = splitFormat(format, count);
    const options = { role, company, avoid: exclude };
    const [mcq, written] = await Promise.all([
        want.mcq ? fromAi(() => collectTechnicalMcqs(subject, difficulty, want.mcq, options)) : { questions: [] },
        want.written ? fromAi(() => generateTechnicalQuestions(subject, difficulty, want.written, options)) : { questions: [] },
    ]);
    const error = mcq.error || written.error;
    if (error) logAiError("Technical question generation", error);

    const mcqs = mcq.questions.map((item) => ({ ...item, type: "mcq", topic: subject }));
    const seen = [...exclude, ...mcqs.map((item) => item.question), ...written.questions.map((item) => item.question)];
    const fill = (kind, missing) => (missing > 0 ? pickTechnical({ subject, difficulty, format: kind, count: missing, exclude: seen }) : NONE);
    const banks = [fill("mcq", want.mcq - mcqs.length), fill("written", want.written - written.questions.length)];

    // Multiple choice first, then written answers.
    const ai = [...mcqs, ...written.questions];
    const bank = { questions: banks.flatMap((item) => item.questions), notices: [...new Set(banks.flatMap((item) => item.notices))] };
    const result = combine(ai, bank, error);
    result.questions.sort((a, b) => (a.type === b.type ? 0 : a.type === "mcq" ? -1 : 1));
    assertQuestions(result.questions, (item) => item.type);
    return result;
}

async function prepareHr({ category, experienceLevel, count, role, company, exclude = [] }) {
    const ai = await fromAi(() => generateHRQuestions(count, experienceLevel, { category, role, company, avoid: exclude }));
    if (ai.error) logAiError("HR question generation", ai.error);

    const missing = count - ai.questions.length;
    const bank = missing > 0
        ? pickHr({ category, experienceLevel, count: missing, exclude: [...exclude, ...ai.questions.map((item) => item.question)] })
        : NONE;
    const result = combine(ai.questions, bank, ai.error);
    assertQuestions(result.questions, "hr");
    return result;
}

// Question texts from the learner's latest sessions, so new sets are different.
async function recentQuestions(Model, filter) {
    const sessions = await Model.find(filter).sort({ createdAt: -1 }).limit(5).select("questions.question");
    return sessions.flatMap((session) => session.questions.map((item) => item.question));
}

module.exports = { prepareAptitude, prepareHr, prepareTechnical, reasonFor, recentQuestions };
