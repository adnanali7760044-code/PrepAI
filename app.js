require("dotenv").config();

const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const flash = require("connect-flash");
const session = require("express-session");
const MongoStore = require("connect-mongo").MongoStore;

const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;

const User = require("./models/user.js");
const ExpressError = require("./utils/expressError.js");
const { redirectToReact } = require("./utils/reactFrontend.js");

const authRoutes = require("./routes/auth.js");
const profileRoutes = require("./routes/profile.js");
const aptitudeRoutes = require("./routes/aptitude.js");
const codingRoutes = require("./routes/coding.js");
const technicalInterviewRoutes = require("./routes/technicalInterview.js");
const hrInterviewRoutes = require("./routes/hrInterview.js");
const dashboardRoutes = require("./routes/dashboard.js");
const exploreRoutes = require("./routes/explore.js");
const preferencesRoutes = require("./routes/preferences.js");
const { endUnusableSessions } = require("./middlewares.js");
const { startAccountSetup } = require("./utils/accountSetup.js");
const { isEmailConfigured, reportEmailStatus, resetTransporter } = require("./utils/mailer.js");
const { watchEnvFile } = require("./utils/envReload.js");
const { isAiConfigured, resetAi } = require("./utils/gemini.js");
const { logAiError, redact } = require("./utils/aiErrors.js");
const { resetCache: resetCodeRunner, isExecutionConfigured, describeProvider } = require("./utils/codeRunner.js");

const app = express();
app.disable("x-powered-by");
const PORT = Number(process.env.PORT || 8080);

const MONGO_URL = process.env.MONGO_URL;
const SESSION_SECRET = process.env.SESSION_SECRET;

if (!SESSION_SECRET) {
    throw new Error("SESSION_SECRET is missing from your .env file.");
}
if (SESSION_SECRET.length < 32) {
    console.warn("SESSION_SECRET is too short to protect logins and codes. Use 32 or more random characters.");
}

// True when the site is served over HTTPS (see FRONTEND_ORIGIN in .env).
const IS_HTTPS = (process.env.FRONTEND_ORIGIN || "").startsWith("https://");

mongoose.connect(MONGO_URL)
    .then(async () => {
        console.log("Connected to MongoDB");
        try {
            await startAccountSetup();
        } catch (error) {
            console.error("Account setup failed, so new accounts can't be created:", error.message);
        }
    })
    .catch((err) => {
        console.error("MongoDB connection failed:", err.name);
    });


app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use((req, res, next) => {
    console.log("REQUEST:", req.method, req.originalUrl);
    next();
});
app.use(express.static(path.join(__dirname, "public")));


const sessionOptions = {
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,

    store: MongoStore.create({
        mongoUrl: MONGO_URL
    }),

    cookie: {
        maxAge: 1000 * 60 * 60 * 24,
        // JavaScript can't read it, other sites can't send it with a form, and
        // on an HTTPS site it never travels unencrypted.
        httpOnly: true,
        sameSite: "lax",
        secure: IS_HTTPS
    }
};

// Behind a hosting provider's HTTPS proxy, trust its headers.
if (IS_HTTPS) app.set("trust proxy", 1);

app.use(session(sessionOptions));
app.use(flash());


app.use(passport.initialize());
app.use(passport.session());
app.use(endUnusableSessions);

passport.use(
    new LocalStrategy(
        { usernameField: "email" },
        User.authenticate()
    )
);

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currentUser = req.user;
    next();
});

// ==================== HOME ROUTE ====================

app.get("/", (req, res) => {
    return redirectToReact(res);
});

// Which optional services this server has configured. Lets the app say
// "not set up" honestly instead of showing buttons that can't work.
app.get("/api/status", (req, res) => {
    res.json({
        success: true,
        services: {
            ai: isAiConfigured(),
            emailVerification: isEmailConfigured(),
            codeExecution: isExecutionConfigured(),
            codeExecutionProvider: describeProvider(),
        },
    });
});

app.use("/", authRoutes);
app.use("/", preferencesRoutes);
app.use("/", profileRoutes);
app.use("/api", profileRoutes);
app.use("/aptitude", aptitudeRoutes);
app.use("/api/aptitude", aptitudeRoutes);
app.use("/coding", codingRoutes);
app.use("/api/coding", codingRoutes);
app.use("/technical-interview", technicalInterviewRoutes);
app.use("/api/technical-interview", technicalInterviewRoutes);
app.use("/hr-interview", hrInterviewRoutes);
app.use("/api/hr-interview", hrInterviewRoutes);
app.use("/", dashboardRoutes);
app.use("/explore", exploreRoutes);
app.get("/about", (req, res) => {
    return redirectToReact(res, "/about");
});
 
 

app.all("/{*splat}", (req, res, next) => {
    next(new ExpressError(404, "Page not found!"));
});

// ==================== ERROR HANDLER ====================

app.use((err, req, res, next) => {
        if (res.headersSent) {
        return next(err);
    }
    const statusCode = err.statusCode || 500;
    const message = err.message || "Something went wrong!";

    // Print the real reason in the backend window (learners see a short message).
    if (statusCode >= 500) {
        logAiError(`${req.method} ${req.path} failed`, err);
        if (statusCode === 500 && err.stack) console.error(redact(err.stack));
    }

    if (req.originalUrl.startsWith("/api/")) {
        return res.status(statusCode).json({
            success: false,
            message:
                statusCode === 500
                    ? "Something went wrong. Please try again."
                    : message
        });
    }

    return res.status(statusCode).type("text/plain").send(message);
});

// ==================== START SERVER ====================

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    reportEmailStatus();
});

// Use changed .env settings without a restart.
watchEnvFile(({ applied, restart }) => {
    if (applied.length) {
        resetTransporter();
        resetAi();
        resetCodeRunner();
        console.log(`.env changed. Now using the new ${applied.join(", ")}.`);
        if (applied.some((name) => /^(SMTP|EMAIL|MAIL)_/.test(name))) reportEmailStatus();
    }
    if (restart.length) console.warn(`.env changed. Restart the backend to use the new ${restart.join(", ")}.`);
});
