
const mongoose = require("mongoose");
const { hasFourOptions } = require("../utils/questionFormat");

const questionSchema = new mongoose.Schema(
    {
        question: {
            type: String,
            required: true,
        },
        options: {
            type: [String],
            required: true,
            validate: {
                validator: (options) => hasFourOptions([...options]),
                message: "Each question must have exactly four different options.",
            },
        },
        correctAnswer: {
            type: Number,
            required: true,
            min: 0,
            max: 3,
        },
        explanation: {
            type: String,
            required: true,
        },
        difficulty: {
            type: String,
            enum: ["Easy", "Medium", "Hard"],
        },
        // Who wrote the question: the AI or PrepAI's own question bank.
        source: {
            type: String,
            enum: ["ai", "bank"],
            default: "ai",
        },
        selectedAnswer: {
            type: Number,
            min: 0,
            max: 3,
            default: null,
        },
        // Practice mode: the answer was checked (and is now locked).
        checked: {
            type: Boolean,
            default: false,
        },
    },
    { _id: false }
);

const quizResultSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        topic: {
            type: String,
            required: true,
            trim: true,
        },
        difficulty: {
            type: String,
            enum: ["Easy", "Medium", "Hard"],
            required: true,
        },
        questionType: {
            type: String,
            default: "Mixed",
        },
        // practice = check answers one by one; test = results only at the end.
        mode: {
            type: String,
            enum: ["practice", "test"],
            default: "test",
        },
        // Minutes allowed; 0 = no limit.
        timeLimit: {
            type: Number,
            default: 0,
            min: 0,
        },
        timeTakenSeconds: {
            type: Number,
            default: null,
        },
        questions: {
            type: [questionSchema],
            required: true,
        },
        // Messages for the learner, such as "these come from the question bank".
        notices: {
            type: [String],
            default: [],
        },
        score: {
            type: Number,
            default: 0,
            min: 0,
        },
        totalQuestions: {
            type: Number,
            required: true,
            min: 1,
        },
        status: {
            type: String,
            enum: ["inProgress", "completed"],
            default: "inProgress",
        },
        startedAt: {
            type: Date,
            default: Date.now,
        },
        completedAt: {
            type: Date,
            default: null,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("QuizResult", quizResultSchema);
