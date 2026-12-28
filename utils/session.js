const { canonicalEmail, escapeRegExp } = require("./email.js");
const { DEFAULT_PREFERENCES, getUserPreferences } = require("./preferences.js");
const User = require("../models/user.js");

// What the browser may know about an account.
function getPublicUser(user) {
    return {
        id: user._id,
        name: user.name,
        email: user.email,
        emailVerified: user.emailVerified === true,
        role: user.role || "student",
        college: user.college,
        branch: user.branch,
        semester: user.semester,
        skills: user.skills,
        targetRole: user.targetRole,
        preferences: getUserPreferences(user),
    };
}

async function findAccountByEmail(email) {
    return User.findOne({
        $or: [
            { emailCanonical: canonicalEmail(email) },
            { email: new RegExp(`^${escapeRegExp(email)}$`, "i") },
        ],
    });
}

// Starts a logged-in session. Passport creates a new session id, so an id
// that was known before login is useless afterwards.
function startSession(req, user) {
    return new Promise((resolve, reject) => {
        // The account must be verified, whatever route led here.
        if (user.emailVerified !== true) {
            reject(new Error("Refused to start a session for an unverified account."));
            return;
        }
        req.logIn(user, (error) => {
            if (error) return reject(error);
            req.session.authAt = Date.now();
            return resolve();
        });
    });
}

module.exports = { DEFAULT_PREFERENCES, findAccountByEmail, getPublicUser, startSession };
