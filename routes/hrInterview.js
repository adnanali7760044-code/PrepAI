const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

const HRInterview = require("../models/hrInterview.js");
const { prepareHr, recentQuestions } = require("../utils/questionSource.js");
const { markHr, roundTotal } = require("../utils/interviewMarking.js");
const { isText, readChoice } = require("../utils/questionFormat.js");
const { isloggedIn } = require("../middlewares.js");
const wrapAsync = require("../utils/wrapAsync.js");
const { redirectToReact } = require("../utils/reactFrontend.js");
const {
    HR_CATEGORIES,
    INTERVIEW_DURATIONS,
    INTERVIEW_MODES,
    TARGET_COMPANIES,
    TARGET_ROLES,
} = require("../utils/practiceOptions.js");
const {
    getDeadline,
    getGuidance,
    ALLOWED_LEVELS,
    ALLOWED_QUESTION_COUNTS,
    getSubmittedAnswer,
    isApiRequest,
    serializeInterview,
    summarizeInterview,
} = require("../utils/hrInterviewApi.js");

// React uses /api/hr-interview; other addresses go to the matching React page.
function fail(req, res, status, message, page = "/interview/hr") {
    if (isApiRequest(req)) return res.status(status).json({ success: false, message });
    req.flash("error", message);
    return redirectToReact(res, page);
}
const pageOf = (interview) => `/interview/hr/${encodeURIComponent(interview._id)}`;

// Finds the learner's own interview, or sends the error and returns null.
async function findOwn(req, res) {
    if (!mongoose.isValidObjectId(req.params.id)) {
        fail(req, res, 400, "Invalid interview ID.");
        return null;
    }
    const interview = await HRInterview.findOne({ _id: req.params.id, user: req.user._id });
    if (!interview) {
        fail(req, res, 404, "Interview not found or access denied.");
        return null;
    }
    if (interview.status !== "completed" && !interview.questions.every((item) => isText(item.question) && isText(item.sampleAnswer))) {
        fail(req, res, 409, "This saved interview has an incomplete question. Please start a new one.");
        return null;
    }
    return interview;
}

// HR interview options
router.get("/", isloggedIn, (req, res) => {
    if (!isApiRequest(req)) return redirectToReact(res, "/interview/hr");
    return res.json({
        success: true,
        experienceLevels: ALLOWED_LEVELS,
        questionCounts: ALLOWED_QUESTION_COUNTS,
        categories: HR_CATEGORIES,
        roles: TARGET_ROLES,
        companies: TARGET_COMPANIES,
        durations: INTERVIEW_DURATIONS,
        modes: INTERVIEW_MODES,
    });
});

// Generate and save a new HR interview
router.post("/generate", isloggedIn, wrapAsync(async (req, res) => {
    const { experienceLevel } = req.body;
    const count = Number(req.body.totalQuestions);
    const category = req.body.category || "General HR";
    const role = req.body.role || "Any role";
    const company = req.body.company || "Any company";
    const mode = req.body.mode || "mock";
    const duration = Number(req.body.duration ?? 0);

    if (
        !HR_CATEGORIES.includes(category) ||
        !TARGET_ROLES.includes(role) ||
        !TARGET_COMPANIES.includes(company) ||
        !["practice", "mock"].includes(mode) ||
        !INTERVIEW_DURATIONS.includes(duration)
    ) {
        return fail(req, res, 400, "Please select valid interview options.");
    }
    if (!ALLOWED_LEVELS.includes(experienceLevel)) return fail(req, res, 400, "Please select a valid experience level.");
    if (!ALLOWED_QUESTION_COUNTS.includes(count)) return fail(req, res, 400, "Please select 3, 5, 7 or 10 questions.");

    const { questions, notices } = await prepareHr({
        category,
        experienceLevel,
        count,
        role,
        company,
        exclude: await recentQuestions(HRInterview, { user: req.user._id }),
    });

    const interview = await HRInterview.create({
        user: req.user._id,
        experienceLevel,
        totalQuestions: questions.length,
        category,
        role,
        company,
        mode,
        duration,
        notices,
        questions,
    });

    if (!isApiRequest(req)) return redirectToReact(res, pageOf(interview));
    return res.status(201).json({
        success: true,
        interviewId: String(interview._id),
        interview: serializeInterview(interview),
    });
}));

// Interview history - keep this before /:id
router.get("/history", isloggedIn, wrapAsync(async (req, res) => {
    if (!isApiRequest(req)) return redirectToReact(res, "/interview/hr");
    const interviews = await HRInterview.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.json({ success: true, interviews: interviews.map(summarizeInterview) });
}));

// Open an interview session
router.get("/:id", isloggedIn, wrapAsync(async (req, res) => {
    const interview = await findOwn(req, res);
    if (!interview) return undefined;
    if (!isApiRequest(req)) return redirectToReact(res, pageOf(interview));
    return res.json({
        success: true,
        interview: serializeInterview(interview),
        completed: interview.status === "completed",
    });
}));

// Practice mode: how to answer one question, with a sample answer.
router.post("/:id/hint", isloggedIn, wrapAsync(async (req, res) => {
    const interview = await findOwn(req, res);
    if (!interview) return undefined;
    if (interview.mode !== "practice") return fail(req, res, 403, "Sample answers are only available in practice mode.");

    const index = readChoice(req.body.index, interview.questions.length);
    if (index === null) return fail(req, res, 400, "Invalid question number.");
    return res.json({ success: true, index, ...getGuidance(interview.questions[index]) });
}));

// Submit answers and evaluate them
router.post("/:id/submit", isloggedIn, wrapAsync(async (req, res) => {
    const interview = await findOwn(req, res);
    if (!interview) return undefined;
    if (interview.status === "completed") return fail(req, res, 409, "This interview has already been submitted.", pageOf(interview));

    const answers = interview.questions.map((question, index) => getSubmittedAnswer(req.body.answers, index));

    // When a timed interview has run out, unanswered questions score 0 instead
    // of blocking the submission.
    const deadline = getDeadline(interview);
    const timeUp = deadline && Date.now() >= deadline.getTime() - 5000;
    if (!timeUp && answers.some((answer) => !answer)) {
        return fail(req, res, 400, "Please answer every question before submitting.", pageOf(interview));
    }

    interview.questions.forEach((question, index) => {
        question.userAnswer = answers[index];
    });
    const notice = await markHr(interview, [...interview.questions]);

    if (notice) interview.notices.push(notice);
    interview.totalScore = roundTotal(interview.questions);
    interview.status = "completed";
    interview.completedAt = new Date();
    await interview.save();

    if (!isApiRequest(req)) return redirectToReact(res, pageOf(interview));
    return res.json({ success: true, interview: serializeInterview(interview) });
}));

// Asks the AI to mark answers that only got the basic check.
router.post("/:id/feedback", isloggedIn, wrapAsync(async (req, res) => {
    const interview = await findOwn(req, res);
    if (!interview) return undefined;
    const waiting = interview.questions.filter((item) => item.evaluation === "basic");
    if (interview.status !== "completed" || !waiting.length) return fail(req, res, 409, "These answers don't need new feedback.");

    const notice = await markHr(interview, waiting);
    if (notice) return fail(req, res, 503, "AI feedback still isn't available. Your basic check is unchanged. Please try again later.");

    interview.notices = interview.notices.filter((text) => !text.includes("basic check"));
    interview.totalScore = roundTotal(interview.questions);
    await interview.save();
    return res.json({ success: true, interview: serializeInterview(interview) });
}));

// Interview results
router.get("/:id/result", isloggedIn, wrapAsync(async (req, res) => {
    const interview = await findOwn(req, res);
    if (!interview) return undefined;
    if (!isApiRequest(req)) return redirectToReact(res, pageOf(interview));
    if (interview.status !== "completed") return fail(req, res, 409, "Complete the interview before viewing results.");

    const maximumScore = interview.totalQuestions * 10;
    return res.json({
        success: true,
        interview: serializeInterview(interview),
        maximumScore,
        percentage: maximumScore ? Math.round((interview.totalScore / maximumScore) * 100) : 0,
    });
}));

module.exports = router;
