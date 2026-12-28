const mongoose = require("mongoose");

const TechnicalInterview = require("../models/technicalInterview");
const { prepareTechnical, recentQuestions } = require("../utils/questionSource");
const { markMcq, markTechnical, roundTotal } = require("../utils/interviewMarking");
const { hasFourOptions, isText, readChoice } = require("../utils/questionFormat");
const wrapAsync = require("../utils/wrapAsync");
const { redirectToReact } = require("../utils/reactFrontend");
const {
    DIFFICULTIES,
    INTERVIEW_COUNTS,
    INTERVIEW_DURATIONS,
    TARGET_COMPANIES,
    TARGET_ROLES,
    TECHNICAL_FORMATS,
    TECHNICAL_SUBJECTS,
} = require("../utils/practiceOptions");

const FORMATS = TECHNICAL_FORMATS.map((item) => item.value);

function getDeadline(interview) {
    if (!interview.duration || !interview.startedAt) return null;
    return new Date(new Date(interview.startedAt).getTime() + interview.duration * 60 * 1000);
}

// React uses /api/...; anything else is an old page address, so go to React.
function isApi(req) {
    return req.originalUrl.startsWith("/api/");
}

function fail(req, res, status, message, page = "/interview/technical") {
    if (isApi(req)) return res.status(status).json({ success: false, message });
    req.flash("error", message);
    return redirectToReact(res, page);
}

// Interviews saved before this version kept the improved answer inside feedback.
function splitFeedback(question) {
    if (question.improvedAnswer || !question.feedback) return {};
    const [feedback, improvedAnswer] = question.feedback.split("\n\nImproved answer:\n");
    return improvedAnswer ? { feedback, improvedAnswer } : {};
}

// Answers and explanations are sent only when the learner may see them:
// after submitting, or after checking a multiple-choice answer in practice mode.
function getPublicQuestion(question, completed, interview) {
    const base = {
        _id: question._id,
        type: question.type || "written",
        topic: question.topic || interview.subject,
        difficulty: question.difficulty || interview.difficulty,
        source: question.source,
        question: question.question,
    };
    if (base.type === "mcq") {
        base.options = question.options;
        if (completed || question.checked) {
            Object.assign(base, {
                checked: question.checked,
                selectedAnswer: question.selectedAnswer ?? null,
                correctAnswer: question.correctAnswer,
                explanation: question.explanation,
            });
        }
    } else if (completed) {
        Object.assign(base, {
            expectedAnswer: question.expectedAnswer,
            keyPoints: question.keyPoints || [],
            explanation: question.explanation || "",
            example: question.example || "",
            followUps: question.followUps || [],
            userAnswer: question.userAnswer,
            feedback: question.feedback,
            improvedAnswer: question.improvedAnswer || "",
            ...splitFeedback(question),
        });
    }
    if (completed) Object.assign(base, { score: question.score, evaluation: question.evaluation || "" });
    return base;
}

function getInterviewSummary(interview) {
    return {
        _id: interview._id,
        subject: interview.subject,
        difficulty: interview.difficulty,
        role: interview.role,
        company: interview.company,
        mode: interview.mode,
        format: interview.format || "written",
        duration: interview.duration,
        totalQuestions: interview.totalQuestions,
        totalScore: interview.totalScore,
        status: interview.status,
        startedAt: interview.startedAt,
        completedAt: interview.completedAt,
        createdAt: interview.createdAt,
    };
}

function getInterviewData(interview) {
    const data = interview.toObject ? interview.toObject() : interview;
    const completed = data.status === "completed";
    return {
        ...getInterviewSummary(data),
        notices: data.notices || [],
        deadline: getDeadline(data),
        serverTime: new Date(),
        questions: data.questions.map((question) => getPublicQuestion(question, completed, data)),
    };
}

// A question must have its four options or a model answer to be shown.
function isUsable(interview) {
    return interview.questions.length > 0 && interview.questions.every((item) => (
        item.type === "mcq"
            ? hasFourOptions([...(item.options || [])]) && Number.isInteger(item.correctAnswer)
            : isText(item.question) && isText(item.expectedAnswer)
    ));
}

// Finds the learner's own interview, or sends the error and returns null.
async function findOwn(req, res) {
    if (!mongoose.isValidObjectId(req.params.id)) {
        fail(req, res, 400, "Invalid interview ID.");
        return null;
    }
    const interview = await TechnicalInterview.findOne({ _id: req.params.id, user: req.user._id });
    if (!interview) {
        fail(req, res, 404, "Interview not found.");
        return null;
    }
    if (interview.status !== "completed" && !isUsable(interview)) {
        fail(req, res, 409, "This saved interview has an incomplete question. Please start a new one.");
        return null;
    }
    return interview;
}

const pageOf = (interview) => `/interview/technical/${encodeURIComponent(interview._id)}`;

module.exports.GenerateInterview = wrapAsync(async (req, res) => {
    const { subject, difficulty } = req.body;
    const count = Number(req.body.numberOfQuestions);
    const role = req.body.role || "Any role";
    const company = req.body.company || "Any company";
    const mode = req.body.mode || "mock";
    const format = req.body.format || "written";
    const duration = Number(req.body.duration ?? 0);

    if (!TECHNICAL_SUBJECTS.includes(subject)) return fail(req, res, 400, "Please select a valid subject.");
    if (!DIFFICULTIES.includes(difficulty)) return fail(req, res, 400, "Please select a valid difficulty.");
    if (!INTERVIEW_COUNTS.includes(count)) return fail(req, res, 400, "Choose 3, 5, 7 or 10 questions.");
    if (!FORMATS.includes(format)) return fail(req, res, 400, "Please select a valid question format.");
    if (
        !TARGET_ROLES.includes(role) ||
        !TARGET_COMPANIES.includes(company) ||
        !["practice", "mock"].includes(mode) ||
        !INTERVIEW_DURATIONS.includes(duration)
    ) {
        return fail(req, res, 400, "Please select valid interview options.");
    }

    const { questions, notices } = await prepareTechnical({
        subject,
        difficulty,
        format,
        count,
        role,
        company,
        exclude: await recentQuestions(TechnicalInterview, { user: req.user._id, subject }),
    });

    const interview = await TechnicalInterview.create({
        user: req.user._id,
        subject,
        difficulty,
        role,
        company,
        mode,
        format,
        duration,
        notices,
        totalQuestions: questions.length,
        questions,
    });

    if (!isApi(req)) return redirectToReact(res, pageOf(interview));
    return res.status(201).json({ success: true, interviewId: interview._id, notices });
});

// Practice mode: show the key points a good answer should cover.
module.exports.InterviewHint = wrapAsync(async (req, res) => {
    const interview = await findOwn(req, res);
    if (!interview) return undefined;
    if (interview.mode !== "practice") return fail(req, res, 403, "Hints are only available in practice mode.");

    const index = readChoice(req.body.index, interview.questions.length);
    if (index === null) return fail(req, res, 400, "Invalid question number.");
    const question = interview.questions[index];
    if (question.type === "mcq") return fail(req, res, 400, "Check your answer to see the explanation for this question.");

    return res.json({ success: true, index, keyPoints: question.keyPoints || [] });
});

// Practice mode: check one multiple-choice answer. The answer is then locked.
module.exports.CheckInterviewAnswer = wrapAsync(async (req, res) => {
    const interview = await findOwn(req, res);
    if (!interview) return undefined;
    if (interview.mode !== "practice") return fail(req, res, 403, "Answers are shown at the end of a mock interview.");
    if (interview.status === "completed") return fail(req, res, 409, "This interview has already been submitted.");

    const index = readChoice(req.body.index, interview.questions.length);
    if (index === null) return fail(req, res, 400, "Invalid question number.");
    const question = interview.questions[index];
    if (question.type !== "mcq") return fail(req, res, 400, "Written answers are marked when you submit the interview.");
    const answer = readChoice(req.body.answer);
    if (answer === null) return fail(req, res, 400, "Choose one of the four options.");

    if (!question.checked) {
        question.selectedAnswer = answer;
        question.checked = true;
        await interview.save();
    }

    return res.json({
        success: true,
        index,
        selectedAnswer: question.selectedAnswer,
        correctAnswer: question.correctAnswer,
        correct: question.selectedAnswer === question.correctAnswer,
        explanation: question.explanation,
    });
});

module.exports.InterviewHistory = wrapAsync(async (req, res) => {
    if (!isApi(req)) return redirectToReact(res, "/interview/history");
    const interviews = await TechnicalInterview.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.json({ success: true, interviews: interviews.map(getInterviewSummary) });
});

module.exports.DisplayInterview = wrapAsync(async (req, res) => {
    const interview = await findOwn(req, res);
    if (!interview) return undefined;
    if (!isApi(req)) return redirectToReact(res, pageOf(interview));
    return res.json({
        success: true,
        interview: getInterviewData(interview),
        completed: interview.status === "completed",
    });
});

module.exports.InterviewEvaluate = wrapAsync(async (req, res) => {
    const interview = await findOwn(req, res);
    if (!interview) return undefined;
    if (interview.status === "completed") {
        if (!isApi(req)) return redirectToReact(res, pageOf(interview));
        return res.json({ success: true, interview: getInterviewData(interview) });
    }

    // Read every answer first, so nothing is changed if one is missing.
    const answers = interview.questions.map((question) => {
        const raw = req.body.answers?.[question._id.toString()];
        if (question.type === "mcq") return question.checked ? question.selectedAnswer : readChoice(raw);
        return typeof raw === "string" ? raw.trim().slice(0, 10000) : "";
    });

    // When a timed interview has run out, unanswered questions score 0 instead
    // of blocking the submission.
    const deadline = getDeadline(interview);
    const timeUp = deadline && Date.now() >= deadline.getTime() - 5000;
    if (!timeUp && answers.some((answer) => answer === null || answer === "")) {
        return fail(req, res, 400, "Please answer every question before submitting.", pageOf(interview));
    }

    interview.questions.forEach((question, index) => {
        if (question.type === "mcq") {
            question.selectedAnswer = answers[index] ?? undefined;
            markMcq(question);
        } else {
            question.userAnswer = answers[index];
        }
    });
    const notice = await markTechnical(interview, interview.questions.filter((item) => item.type !== "mcq"));

    if (notice) interview.notices.push(notice);
    interview.totalScore = roundTotal(interview.questions);
    interview.status = "completed";
    interview.completedAt = new Date();
    await interview.save();

    if (!isApi(req)) return redirectToReact(res, pageOf(interview));
    return res.json({ success: true, interview: getInterviewData(interview) });
});

// Asks the AI to mark answers that only got the basic check.
module.exports.RetryAiFeedback = wrapAsync(async (req, res) => {
    const interview = await findOwn(req, res);
    if (!interview) return undefined;
    const waiting = interview.questions.filter((item) => item.evaluation === "basic");
    if (interview.status !== "completed" || !waiting.length) {
        return fail(req, res, 409, "These answers don't need new feedback.");
    }

    const notice = await markTechnical(interview, waiting);
    if (notice) return fail(req, res, 503, "AI feedback still isn't available. Your basic check is unchanged. Please try again later.");

    interview.notices = interview.notices.filter((text) => !text.includes("basic check"));
    interview.totalScore = roundTotal(interview.questions);
    await interview.save();
    return res.json({ success: true, interview: getInterviewData(interview) });
});

module.exports.InterviewResult = wrapAsync(async (req, res) => {
    const interview = await findOwn(req, res);
    if (!interview) return undefined;
    if (!isApi(req)) return redirectToReact(res, pageOf(interview));
    if (interview.status !== "completed") return fail(req, res, 409, "Complete the interview before viewing the result.");
    return res.json({ success: true, interview: getInterviewData(interview) });
});

module.exports.DeleteInterview = wrapAsync(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return fail(req, res, 400, "Invalid interview ID.");
    const interview = await TechnicalInterview.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!interview) return fail(req, res, 404, "Interview not found.");
    return res.json({ success: true, message: "Interview deleted successfully." });
});

module.exports.getInterviewData = getInterviewData;
