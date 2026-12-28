const { EXPERIENCE_LEVELS, INTERVIEW_COUNTS } = require("./practiceOptions");

function getDeadline(interview) {
    if (!interview.duration || !interview.startedAt) return null;
    return new Date(new Date(interview.startedAt).getTime() + interview.duration * 60 * 1000);
}

function isApiRequest(req) {
    return req.originalUrl.startsWith("/api/");
}

function summarizeInterview(interview) {
    return {
        _id: interview._id,
        experienceLevel: interview.experienceLevel,
        category: interview.category,
        role: interview.role,
        company: interview.company,
        mode: interview.mode,
        duration: interview.duration,
        totalQuestions: interview.totalQuestions,
        totalScore: interview.totalScore,
        status: interview.status,
        startedAt: interview.startedAt,
        completedAt: interview.completedAt,
        createdAt: interview.createdAt,
    };
}

// What practice mode can reveal, and what everyone sees after submitting.
function getGuidance(question) {
    const star = question.starExample;
    return {
        purpose: question.purpose,
        keyPoints: question.keyPoints || [],
        structure: question.structure || "",
        sampleAnswer: question.sampleAnswer,
        starExample: star?.situation ? { situation: star.situation, task: star.task, action: star.action, result: star.result } : null,
    };
}

// Sample answers, points and scores are sent only after the interview is done.
function serializeInterview(interview) {
    const data = interview.toObject ? interview.toObject() : { ...interview };
    const completed = data.status === "completed";
    return {
        ...summarizeInterview(data),
        notices: data.notices || [],
        deadline: getDeadline(data),
        serverTime: new Date(),
        questions: data.questions.map((question) => ({
            _id: question._id,
            type: "hr",
            question: question.question,
            category: question.category || data.category,
            purpose: question.purpose,
            source: question.source,
            ...(completed
                ? {
                    ...getGuidance(question),
                    userAnswer: question.userAnswer,
                    score: question.score,
                    feedback: question.feedback,
                    improvedAnswer: question.improvedAnswer,
                    evaluation: question.evaluation || "",
                }
                : {}),
        })),
    };
}

function getSubmittedAnswer(answers, index) {
    const answer = answers?.[index];
    return typeof answer === "string" ? answer.trim().slice(0, 5000) : "";
}

module.exports = {
    getDeadline,
    getGuidance,
    ALLOWED_LEVELS: EXPERIENCE_LEVELS,
    ALLOWED_QUESTION_COUNTS: INTERVIEW_COUNTS,
    getSubmittedAnswer,
    isApiRequest,
    serializeInterview,
    summarizeInterview,
};
