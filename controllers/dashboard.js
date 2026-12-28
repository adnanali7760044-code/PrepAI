const QuizResult = require("../models/quizResult.js");
const CodingAttempt = require("../models/codingAttempt.js");
const TechnicalInterview = require("../models/technicalInterview.js");
const HRInterview = require("../models/hrInterview.js");
const wrapAsync = require("../utils/wrapAsync.js");
const { redirectToReact } = require("../utils/reactFrontend.js");
const { generateStudyRecommendations } = require("../utils/studyRecommendations.js");
const { logAiError, getAiUserMessage } = require("../utils/aiErrors.js");
const { monthlyCounts, dailyCounts } = require("../utils/activityStats.js");

module.exports.DashBoard = wrapAsync(async (req, res) => {
    return redirectToReact(res, "/dashboard");
});

module.exports.StudyPlanGen = wrapAsync(async (req, res) => {
    const completedQuizzes = await QuizResult.find({
        user: req.user._id,
        status: "completed",
    });

    if (completedQuizzes.length === 0) {
        return res.status(400).json({
            success: false,
            message: "Complete an aptitude quiz before generating recommendations.",
        });
    }

    let studyPlan;

    try {
        studyPlan = await generateStudyRecommendations(completedQuizzes);
    } catch (error) {
        logAiError("Study plan generation failed", error);

        return res.status(502).json({
            success: false,
            message: getAiUserMessage(error, "The AI service could not generate a valid study plan. Please try again."),
        });
    }

    req.session.studyPlan = studyPlan;
    return res.json({ success: true, studyPlan });
});

module.exports.GetStudyPlan = (req, res) => {
    return res.json({ studyPlan: req.session.studyPlan || null });
};

// All values below are calculated from the logged-in user's saved MongoDB records.
module.exports.DashboardStats = wrapAsync(async (req, res) => {
    const userId = req.user._id;

    const [
        completedQuizzes,
        codingAttempts,
        completedTechnicalInterviews,
        completedHrInterviews,
    ] = await Promise.all([
        QuizResult.find({ user: userId, status: "completed" })
            .select("topic difficulty score totalQuestions completedAt createdAt")
            .sort({ completedAt: -1 }),
        CodingAttempt.find({ user: userId })
            .select("problem language createdAt updatedAt")
            .sort({ createdAt: -1 }),
        TechnicalInterview.find({ user: userId, status: "completed" })
            .select("subject difficulty totalQuestions totalScore completedAt createdAt")
            .sort({ completedAt: -1 }),
        HRInterview.find({ user: userId, status: "completed" })
            .select("experienceLevel totalQuestions totalScore completedAt createdAt")
            .sort({ completedAt: -1 }),
    ]);

    const aptitudeQuestions = completedQuizzes.reduce((sum, quiz) => sum + (quiz.totalQuestions || 0), 0);
    const aptitudeCorrect = completedQuizzes.reduce((sum, quiz) => sum + (quiz.score || 0), 0);
    const codingUniqueProblems = new Set(codingAttempts.map((attempt) => String(attempt.problem)));

    const summarizeInterviews = (interviews) => {
        const sessions = interviews.length;
        const questions = interviews.reduce((sum, item) => sum + (item.totalQuestions || 0), 0);
        const score = interviews.reduce((sum, item) => sum + (item.totalScore || 0), 0);
        return {
            sessions,
            questions,
            averageScore: questions ? Math.round((score / (questions * 10)) * 100) : null,
            records: interviews.slice(0, 8).map((item) => ({
                title: item.subject || item.experienceLevel || "Interview",
                difficulty: item.difficulty || null,
                questions: item.totalQuestions || 0,
                score: item.totalScore || 0,
                completedAt: item.completedAt || item.createdAt,
            })),
        };
    };

    const analytics = {
        aptitude: {
            sessions: completedQuizzes.length,
            questions: aptitudeQuestions,
            correctAnswers: aptitudeCorrect,
            averageScore: aptitudeQuestions ? Math.round((aptitudeCorrect / aptitudeQuestions) * 100) : null,
            records: completedQuizzes.slice(0, 8).map((quiz) => ({
                title: quiz.topic,
                difficulty: quiz.difficulty,
                questions: quiz.totalQuestions,
                score: quiz.score,
                percentage: quiz.totalQuestions ? Math.round((quiz.score / quiz.totalQuestions) * 100) : 0,
                completedAt: quiz.completedAt || quiz.createdAt,
            })),
        },
        coding: {
            attempts: codingAttempts.length,
            uniqueProblemsAttempted: codingUniqueProblems.size,
            records: codingAttempts.slice(0, 8).map((attempt) => ({
                title: "Coding problem attempt",
                language: attempt.language,
                completedAt: attempt.createdAt || attempt.updatedAt,
            })),
        },
        technical: summarizeInterviews(completedTechnicalInterviews),
        hr: summarizeInterviews(completedHrInterviews),
    };

    // Practice sessions over time, for the dashboard activity chart.
    const activityDates = [
        ...completedQuizzes.map((quiz) => quiz.completedAt || quiz.createdAt),
        ...codingAttempts.map((attempt) => attempt.createdAt || attempt.updatedAt),
        ...completedTechnicalInterviews.map((item) => item.completedAt || item.createdAt),
        ...completedHrInterviews.map((item) => item.completedAt || item.createdAt),
    ];

    res.json({
        activity: {
            monthly: monthlyCounts(activityDates, 6),
            daily: dailyCounts(activityDates, 7),
        },
        metrics: {
            questionsPracticed: aptitudeQuestions,
            codingAttempts: codingAttempts.length,
            interviewsCompleted: completedTechnicalInterviews.length + completedHrInterviews.length,
            aptitudeAccuracy: analytics.aptitude.averageScore,
        },
        analytics,
    });
});
