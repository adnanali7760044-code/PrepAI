const mongoose = require("mongoose");

const codingAttemptSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
    },
    problem: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "CodingProblem",
        required: true,
    },
    submittedCode: {
        type: String,
        required: true,
        maxlength: 50000,
    },
    language: {
        type: String,
        enum: ["Python", "C", "C++", "Java", "JavaScript"],
        required: true,
    },
    // Judge result. judged=false when code execution wasn't available.
    judged: {
        type: Boolean,
        default: false,
    },
    verdict: {
        type: String,
        default: "Not judged",
    },
    passedCount: {
        type: Number,
        default: 0,
    },
    totalCount: {
        type: Number,
        default: 0,
    },
    notes: {
        type: String,
        default: "",
        maxlength: 2000,
    },
}, { timestamps: true });

module.exports = mongoose.model("CodingAttempt", codingAttemptSchema);
