const mongoose = require("mongoose");
const passportLocalMongoose = require("passport-local-mongoose");
const { canonicalEmail } = require("../utils/email");

const preferencesSchema = new mongoose.Schema(
    {
        language: { type: String, default: "Python" },
        difficulty: { type: String, default: "Medium" },
        modules: { type: [String], default: undefined },
        practiceMode: { type: String, default: "practice" },
        aptitudeQuestions: { type: Number, default: 10 },
        codingQuestions: { type: Number, default: 3 },
        timeLimit: { type: Number, default: 0 },
        interviewDuration: { type: Number, default: 20 },
        showHints: { type: Boolean, default: true },
        reduceMotion: { type: Boolean, default: false },
    },
    { _id: false }
);

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    // Gmail-aware form of the email (dots and +tags removed for Gmail).
    // Stops one mailbox from creating two accounts. Its unique index is made
    // in utils/accountSetup.js, after old accounts have been checked.
    emailCanonical: {
        type: String
    },
    // True only after the owner entered a code sent to this address. Accounts
    // that aren't verified can't log in.
    emailVerified: {
        type: Boolean,
        default: false
    },
    role: {
        type: String,
        enum: ["student", "admin"],
        default: "student"
    },
    // Sessions that started before this moment are logged out.
    passwordChangedAt: {
        type: Date
    },
    college: {
        type: String
    },
    branch: {
        type: String
    },
    semester: {
        type: Number
    },
    skills: [
        {
            type: String
        }
    ],
    targetRole: {
        type: String
    },
    preferences: {
        type: preferencesSchema,
        default: () => ({})
    }
});

userSchema.pre("save", function setCanonicalEmail() {
    if (this.isModified("email") || !this.emailCanonical) {
        this.emailCanonical = canonicalEmail(this.email);
    }
});

userSchema.plugin(passportLocalMongoose.default, {
    usernameField: "email",
    // "Test@Gmail.com" and "test@gmail.com" are the same account.
    usernameCaseInsensitive: true,
    errorMessages: {
        // An account without a password (see accountSetup.js) must look the
        // same as a wrong password.
        NoSaltValueStoredError: "Incorrect email or password.",
        IncorrectPasswordError: "Incorrect email or password.",
        IncorrectUsernameError: "Incorrect email or password.",
        UserExistsError: "An account with this email already exists."
    }
});

const User = mongoose.model("User", userSchema);

module.exports = User;
