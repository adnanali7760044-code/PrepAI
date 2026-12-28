const passport = require("passport");

const { redirectToReact } = require("../utils/reactFrontend.js");
const { getPublicUser, startSession } = require("../utils/session.js");
const { startExistingAccountVerification } = require("./registration.js");

const BAD_LOGIN = "Incorrect email or password.";

module.exports.RegisterForm = (req, res) =>
    redirectToReact(res, req.isAuthenticated() ? "/dashboard" : "/register");

module.exports.LoginForm = (req, res) =>
    redirectToReact(res, req.isAuthenticated() ? "/dashboard" : "/login");

function checkPassword(req, res, next) {
    return new Promise((resolve, reject) => {
        passport.authenticate("local", (error, user) => (error ? reject(error) : resolve(user)))(req, res, next);
    });
}

// POST /api/auth/login
module.exports.Login = async (req, res, next) => {
    req.body = res.locals.input;
    const user = await checkPassword(req, res, next);

    // One message for every failure, so it doesn't reveal which emails exist.
    if (!user) {
        return res.status(401).json({ success: false, code: "BAD_LOGIN", message: BAD_LOGIN });
    }

    if (user.emailVerified !== true) {
        return startExistingAccountVerification(req, res, user);
    }

    await startSession(req, user);
    return res.json({ success: true, message: "Login successful.", user: getPublicUser(user) });
};

// GET /api/auth/me
module.exports.Me = (req, res) => {
    const user = req.isAuthenticated() ? getPublicUser(req.user) : null;
    return res.json({ success: true, authenticated: Boolean(user), user });
};

// POST /api/auth/logout
module.exports.Logout = (req, res, next) => {
    req.logout((error) => {
        if (error) return next(error);

        return req.session.destroy((sessionError) => {
            if (sessionError) return next(sessionError);
            res.clearCookie("connect.sid");
            return res.json({ success: true, message: "Logged out successfully." });
        });
    });
};
