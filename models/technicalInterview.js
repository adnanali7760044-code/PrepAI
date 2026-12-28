
const mongoose = require("mongoose");

const { hasFourOptions } = require("../utils/questionFormat");
const { TECHNICAL_SUBJECTS } = require("../utils/practiceOptions");

const isMcq = function () {
    return this.type === "mcq";
};
const text = { type: String, default: "" };

const technicalQuestionSchema = new mongoose.Schema({
    // Interviews saved before multiple choice existed are all "written".
    type: { type: String, enum: ["written", "mcq"], default: "written" },
    topic: text,
    difficulty: { type: String, enum: ["Easy", "Medium", "Hard"] },
    source: { type: String, enum: ["ai", "bank"], default: "ai" },
    question: { type: String, required: true },

    // Written questions
    expectedAnswer: {
        type: String,
        default: "",
        required: [function () { return this.type !== "mcq"; }, "A written question needs a model answer."],
    },
    keyPoints: [String],
    example: text,
    followUps: [String],
    userAnswer: text,
    feedback: text,
    improvedAnswer: text,

    // Multiple-choice questions
    options: {
        type: [String],
        default: undefined,
        validate: {
            validator(options) {
                return this.type !== "mcq" || hasFourOptions([...(options || [])]);
            },
            message: "A multiple-choice question must have exactly four different options.",
        },
        required: [isMcq, "A multiple-choice question needs its options."],
    },
    correctAnswer: { type: Number, min: 0, max: 3, required: [isMcq, "A multiple-choice question needs its answer."] },
    selectedAnswer: { type: Number, min: 0, max: 3 },
    // Practice mode: the answer was checked (and is now locked).
    checked: { type: Boolean, default: false },

    // Both kinds
    explanation: text,
    // Who marked it: key = answer key, ai = Gemini, basic = key-point check,
    // none = it wasn't answered.
    evaluation: { type: String, enum: ["", "key", "ai", "basic", "none"], default: "" },
    score: { type: Number, min: 0, max: 10, default: 0 },
}, { _id: true });

const technicalInterviewSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
    },
    subject: {
        type: String,
        required: true,
        enum: TECHNICAL_SUBJECTS,
    },
    difficulty: {
        type: String,
        enum: ["Easy", "Medium", "Hard"],
        required: true,
    },
    format: {
        type: String,
        enum: ["written", "mcq", "mixed"],
        default: "written",
    },
    notices: {
        type: [String],
        default: [],
    },
    totalQuestions: {
        type: Number,
        required: true,
        min: 1,
        max: 10,
    },
    questions: {
        type: [technicalQuestionSchema],
        validate: {
            validator: function (questions) {
                return questions.length === this.totalQuestions;
            },
            message: "Question count does not match totalQuestions.",
        },
    },
    totalScore: {
        type: Number,
        default: 0,
    },
    // Session options chosen by the learner.
    role: {
        type: String,
        default: "Any role",
    },
    company: {
        type: String,
        default: "Any company",
    },
    // practice = untimed with hints; mock = timed, no hints.
    mode: {
        type: String,
        enum: ["practice", "mock"],
        default: "mock",
    },
    // Minutes allowed; 0 = no limit.
    duration: {
        type: Number,
        default: 0,
        min: 0,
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
}, { timestamps: true });

module.exports = mongoose.model(
    "TechnicalInterview",
    technicalInterviewSchema
);
