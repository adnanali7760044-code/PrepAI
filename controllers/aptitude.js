
const mongoose = require("mongoose");

const QuizResult = require("../models/quizResult");
const { prepareAptitude, recentQuestions } = require("../utils/questionSource");
const { hasFourOptions, readChoice } = require("../utils/questionFormat");
const ExpressError = require("../utils/expressError");
const wrapAsync = require("../utils/wrapAsync");
const { redirectToReact } = require("../utils/reactFrontend");

const {
    APTITUDE_COUNTS,
    APTITUDE_QUESTION_TYPES,
    APTITUDE_TOPICS,
    DIFFICULTIES,
    TIME_LIMITS,
} = require("../utils/practiceOptions");

const ALLOWED_TOPICS = APTITUDE_TOPICS;
const ALLOWED_DIFFICULTIES = DIFFICULTIES;
const QUESTION_TYPE_VALUES = APTITUDE_QUESTION_TYPES.map((item) => item.value);

function getDeadline(quiz) {
    if (!quiz.timeLimit || !quiz.startedAt) return null;
    return new Date(new Date(quiz.startedAt).getTime() + quiz.timeLimit * 60 * 1000);
}

// React requests should send Accept: application/json.
function wantsJson(req) {
    return (
        req.originalUrl.startsWith("/api/") ||
        req.accepts(["html", "json"]) === "json"
    );
}

// A saved quiz with missing options can't be answered fairly, so it isn't shown.
function requireUsableQuiz(quiz) {
    const usable = quiz.questions.length > 0 && quiz.questions.every(
        (item) => hasFourOptions([...item.options]) && Number.isInteger(item.correctAnswer)
    );
    if (!usable) {
        throw new ExpressError(409, "This saved quiz has a question without its four options. Please start a new quiz.");
    }
}

// Never send correct answers or explanations before submission.
function getPublicQuiz(quiz) {
    return {
        _id: quiz._id,
        topic: quiz.topic,
        difficulty: quiz.difficulty,
        questionType: quiz.questionType || "Mixed",
        mode: quiz.mode || "test",
        timeLimit: quiz.timeLimit || 0,
        deadline: getDeadline(quiz),
        serverTime: new Date(),
        totalQuestions: quiz.totalQuestions,
        status: quiz.status,
        startedAt: quiz.startedAt,
        notices: quiz.notices || [],
        questions: quiz.questions.map((question, index) => ({
            index,
            question: question.question,
            options: question.options,
            difficulty: question.difficulty || quiz.difficulty,
            source: question.source,
            // Practice mode: answers already checked stay visible and locked.
            ...(question.checked
                ? {
                    checked: true,
                    selectedAnswer: question.selectedAnswer,
                    correctAnswer: question.correctAnswer,
                    explanation: question.explanation,
                }
                : {}),
        })),
    };
}

function getCompletedQuiz(quiz) {
    return {
        _id: quiz._id,
        topic: quiz.topic,
        difficulty: quiz.difficulty,
        questionType: quiz.questionType || "Mixed",
        mode: quiz.mode || "test",
        timeLimit: quiz.timeLimit || 0,
        timeTakenSeconds: quiz.timeTakenSeconds,
        score: quiz.score,
        totalQuestions: quiz.totalQuestions,
        percentage: Math.round(
            (quiz.score / quiz.totalQuestions) * 100
        ),
        completedAt: quiz.completedAt,
        notices: quiz.notices || [],
        questions: quiz.questions.map((question, index) => ({
            index,
            question: question.question,
            options: question.options,
            difficulty: question.difficulty || quiz.difficulty,
            source: question.source,
            correctAnswer: question.correctAnswer,
            selectedAnswer: question.selectedAnswer,
            explanation: question.explanation,
        })),
    };
}

module.exports.AptitudeGenerate = wrapAsync(async (req, res) => {
    const { topic, difficulty, numberOfQuestions } = req.body;
    const count = Number(numberOfQuestions);
    const questionType = req.body.questionType || "Mixed";
    const mode = req.body.mode || "test";
    const timeLimit = Number(req.body.timeLimit ?? 0);

    if (!ALLOWED_TOPICS.includes(topic)) {
        throw new ExpressError(400, "Please select a valid aptitude topic.");
    }

    if (!ALLOWED_DIFFICULTIES.includes(difficulty)) {
        throw new ExpressError(400, "Please select a valid difficulty level.");
    }

    if (!APTITUDE_COUNTS.includes(count)) {
        throw new ExpressError(400, "Choose 5, 10, 15 or 20 questions.");
    }

    if (!QUESTION_TYPE_VALUES.includes(questionType)) {
        throw new ExpressError(400, "Please select a valid question type.");
    }

    if (!["practice", "test"].includes(mode)) {
        throw new ExpressError(400, "Please select practice mode or test mode.");
    }

    if (!TIME_LIMITS.includes(timeLimit)) {
        throw new ExpressError(400, "Please select a valid time limit.");
    }

    const { questions, notices } = await prepareAptitude({
        topic,
        difficulty,
        questionType,
        count,
        exclude: await recentQuestions(QuizResult, { user: req.user._id, topic }),
    });

    const quiz = await QuizResult.create({
        user: req.user._id,
        topic,
        difficulty,
        questionType,
        mode,
        timeLimit,
        questions,
        notices,
        totalQuestions: questions.length,
    });

    if (wantsJson(req)) {
        return res.status(201).json({
            message: "Quiz generated successfully.",
            quiz: getPublicQuiz(quiz),
        });
    }

    return redirectToReact(
        res,
        `/aptitude?quizId=${encodeURIComponent(quiz._id)}`
    );
});

module.exports.AptitudeHistory = wrapAsync(async (req, res) => {
    const quizzes = await QuizResult.find({
        user: req.user._id,
        status: "completed",
    }).sort({ completedAt: -1 });

    if (wantsJson(req)) {
        return res.json({
            quizzes: quizzes.map((quiz) => ({
                _id: quiz._id,
                topic: quiz.topic,
                difficulty: quiz.difficulty,
                score: quiz.score,
                totalQuestions: quiz.totalQuestions,
                percentage: Math.round(
                    (quiz.score / quiz.totalQuestions) * 100
                ),
                completedAt: quiz.completedAt,
            })),
        });
    }

    return redirectToReact(res, "/aptitude");
});

module.exports.AptitudeWithoutAns = wrapAsync(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        throw new ExpressError(400, "Invalid quiz ID.");
    }

    const quiz = await QuizResult.findOne({
        _id: req.params.id,
        user: req.user._id,
    });

    if (!quiz) {
        throw new ExpressError(404, "Quiz not found.");
    }

    if (quiz.status === "completed") {
        if (wantsJson(req)) {
            return res.json({
                message: "This quiz has already been completed.",
                redirectTo: `/aptitude/${quiz._id}/result`,
            });
        }

        return redirectToReact(
            res,
            `/aptitude?quizId=${encodeURIComponent(quiz._id)}`
        );
    }

    requireUsableQuiz(quiz);

    if (wantsJson(req)) {
        return res.json({ quiz: getPublicQuiz(quiz) });
    }

    return redirectToReact(
        res,
        `/aptitude?quizId=${encodeURIComponent(quiz._id)}`
    );
});

module.exports.AptitudeCalculateScore = wrapAsync(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        throw new ExpressError(400, "Invalid quiz ID.");
    }

    const quiz = await QuizResult.findOne({
        _id: req.params.id,
        user: req.user._id,
    });

    if (!quiz) {
        throw new ExpressError(404, "Quiz not found.");
    }

    if (quiz.status === "completed") {
        if (wantsJson(req)) {
            return res.json({
                message: "This quiz has already been submitted.",
                result: getCompletedQuiz(quiz),
            });
        }

        return redirectToReact(
            res,
            `/aptitude?quizId=${encodeURIComponent(quiz._id)}`
        );
    }

    requireUsableQuiz(quiz);

    let score = 0;

    for (let index = 0; index < quiz.questions.length; index++) {
        // Answers checked in practice mode are locked and can't be changed.
        if (quiz.questions[index].checked) {
            if (quiz.questions[index].selectedAnswer === quiz.questions[index].correctAnswer) {
                score++;
            }
            continue;
        }

        const rawAnswer = req.body[`answer_${index}`];
        const selectedAnswer = readChoice(rawAnswer);

        // Not answered is fine; a value that isn't one of the options is not.
        if (selectedAnswer === null && ![undefined, null, ""].includes(rawAnswer)) {
            throw new ExpressError(400, "Invalid answer submitted.");
        }

        quiz.questions[index].selectedAnswer = selectedAnswer;

        if (
            selectedAnswer !== null &&
            selectedAnswer === quiz.questions[index].correctAnswer
        ) {
            score++;
        }
    }

    quiz.score = score;
    quiz.status = "completed";
    quiz.completedAt = new Date();
    const elapsed = Math.round((quiz.completedAt - new Date(quiz.startedAt)) / 1000);
    quiz.timeTakenSeconds = quiz.timeLimit
        ? Math.min(elapsed, quiz.timeLimit * 60)
        : elapsed;

    await quiz.save();

    if (wantsJson(req)) {
        return res.json({
            message: "Quiz submitted successfully.",
            result: getCompletedQuiz(quiz),
        });
    }

    req.flash("success", "Quiz submitted successfully!");
    return redirectToReact(
        res,
        `/aptitude?quizId=${encodeURIComponent(quiz._id)}`
    );
});

// Practice mode: check one answer right away. The answer is then locked.
module.exports.CheckAnswer = wrapAsync(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        throw new ExpressError(400, "Invalid quiz ID.");
    }

    const quiz = await QuizResult.findOne({
        _id: req.params.id,
        user: req.user._id,
    });

    if (!quiz) {
        throw new ExpressError(404, "Quiz not found.");
    }

    if ((quiz.mode || "test") !== "practice") {
        throw new ExpressError(403, "Answers are revealed only at the end in test mode.");
    }

    if (quiz.status === "completed") {
        throw new ExpressError(409, "This quiz has already been submitted.");
    }

    requireUsableQuiz(quiz);

    const index = readChoice(req.body.index, quiz.questions.length);
    const answer = readChoice(req.body.answer);

    if (index === null) {
        throw new ExpressError(400, "Invalid question number.");
    }

    if (answer === null) {
        throw new ExpressError(400, "Choose one of the four options.");
    }

    const question = quiz.questions[index];

    if (!question.checked) {
        question.selectedAnswer = answer;
        question.checked = true;
        await quiz.save();
    }

    return res.json({
        index,
        selectedAnswer: question.selectedAnswer,
        correctAnswer: question.correctAnswer,
        correct: question.selectedAnswer === question.correctAnswer,
        explanation: question.explanation,
    });
});

module.exports.DisplayResult = wrapAsync(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        throw new ExpressError(400, "Invalid quiz ID.");
    }

    const quiz = await QuizResult.findOne({
        _id: req.params.id,
        user: req.user._id,
        status: "completed",
    });

    if (!quiz) {
        throw new ExpressError(404, "Completed quiz not found.");
    }

    if (wantsJson(req)) {
        return res.json({ result: getCompletedQuiz(quiz) });
    }

    return redirectToReact(
        res,
        `/aptitude?quizId=${encodeURIComponent(quiz._id)}`
    );
});

module.exports.DeleteAptitudeHistory = wrapAsync(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        throw new ExpressError(400, "Invalid quiz ID.");
    }

    const deletedQuiz = await QuizResult.findOneAndDelete({
        _id: id,
        user: req.user._id,
        status: "completed",
    });

    if (!deletedQuiz) {
        throw new ExpressError(
            404,
            "Completed quiz not found in your history."
        );
    }

    res.status(200).json({
        message: "Quiz history deleted successfully.",
        deletedId: deletedQuiz._id,
    });
});