
const mongoose = require("mongoose");

const hrQuestionSchema = new mongoose.Schema({
    question: {
        type: String,
        required: true
    },
    purpose: {
        type: String,
        required: true
    },
    sampleAnswer: {
        type: String,
        required: true
    },
    category: {
        type: String,
        default: ""
    },
    // Points a good answer covers, and how to organise it.
    keyPoints: [String],
    structure: {
        type: String,
        default: ""
    },
    // Only for "tell me about a time" questions.
    starExample: {
        type: new mongoose.Schema({
            situation: String,
            task: String,
            action: String,
            result: String
        }, { _id: false }),
        default: null
    },
    source: {
        type: String,
        enum: ["ai", "bank"],
        default: "ai"
    },
    // ai = Gemini, basic = checklist, none = it wasn't answered.
    evaluation: {
        type: String,
        enum: ["", "ai", "basic", "none"],
        default: ""
    },
    userAnswer: {
        type: String,
        default: ""
    },
    score: {
        type: Number,
        min: 0,
        max: 10,
        default: 0
    },
    feedback: {
        type: String,
        default: ""
    },
    improvedAnswer: {
        type: String,
        default: ""
    }
});

const hrInterviewSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },
    experienceLevel: {
        type: String,
        enum: ["Fresher", "Internship", "Experienced"],
        required: true
    },
    totalQuestions: {
        type: Number,
        required: true,
        min: 1,
        max: 10
    },
    notices: {
        type: [String],
        default: []
    },
    questions: {
        type: [hrQuestionSchema],
        validate: {
            validator: function (questions) {
                return questions.length === this.totalQuestions;
            },
            message: "Question count does not match totalQuestions."
        }
    },
    totalScore: {
        type: Number,
        default: 0
    },
    // Session options chosen by the learner.
    category: {
        type: String,
        default: "General HR",
    },
    role: {
        type: String,
        default: "Any role",
    },
    company: {
        type: String,
        default: "Any company",
    },
    // practice = untimed with sample answers on request; mock = timed.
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
        default: "inProgress"
    },
    startedAt: {
        type: Date,
        default: Date.now
    },
    completedAt: {
        type: Date,
        default: null
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("HRInterview", hrInterviewSchema);
