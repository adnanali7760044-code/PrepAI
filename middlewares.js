


module.exports.isloggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {
        // React/API requests should receive JSON, not an HTML redirect.
        if (
            req.originalUrl.startsWith("/api/") ||
            req.accepts(["html", "json"]) === "json"
        ) {
            return res.status(401).json({
                message: "Please log in to access your PrepAI account.",
            });
        }

        // Legacy browser routes hand off to the React login page.
        req.session.redirectUrl = req.originalUrl;
        req.flash("error", "Please log in to access your PrepAI account.");
        return res.redirect("/login");
    }

    // Second lock: endUnusableSessions already logs these accounts out.
    if (req.user.emailVerified !== true) {
        return res.status(403).json({
            success: false,
            code: "EMAIL_NOT_VERIFIED",
            message: "Verify your email address to use PrepAI. Log in to get a code.",
        });
    }

    next();
};


module.exports.saveRedirectUrl = (req, res, next) => {
    if (req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
    }

    next();
};

// Runs on every request. Logs out accounts whose email was never verified, and
// sessions that started before the password was last changed.
module.exports.endUnusableSessions = (req, res, next) => {
    if (!req.user) return next();

    const changedAt = req.user.passwordChangedAt ? req.user.passwordChangedAt.getTime() : 0;
    const usable = req.user.emailVerified === true && (req.session.authAt || 0) >= changedAt;
    if (usable) return next();

    return req.logout(next);
};

// Checks the request body with a Joi schema. The result is in
// res.locals.input; problems come back as one message per field.
module.exports.validateBody = (schema) => (req, res, next) => {
    const { error, value } = schema.validate(req.body || {}, {
        abortEarly: false,
        stripUnknown: true,
    });

    if (error) {
        const errors = {};
        for (const detail of error.details) {
            const field = detail.path[0] || "form";
            errors[field] = errors[field] || detail.message;
        }
        return res.status(400).json({
            success: false,
            code: "INVALID_INPUT",
            message: Object.values(errors)[0],
            errors,
        });
    }

    res.locals.input = value;
    return next();
};
