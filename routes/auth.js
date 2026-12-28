const express = require("express");

const wrapAsync = require("../utils/wrapAsync.js");
const { validateBody } = require("../middlewares.js");
const { canonicalEmail } = require("../utils/email.js");
const { createRateLimiter } = require("../utils/rateLimit.js");
const {
    codeSchema,
    forgotPasswordSchema,
    loginSchema,
    resetPasswordSchema,
    userSchema,
} = require("../schema.js");
const Auth = require("../controllers/auth.js");
const Registration = require("../controllers/registration.js");
const PasswordReset = require("../controllers/passwordReset.js");

const router = express.Router();
const MINUTE = 60 * 1000;

// These limits are per network address. The limits per email address and per
// code are stored in the database (utils/otp.js), so a restart doesn't reset them.
const checkEmailLimiter = createRateLimiter({
    windowMs: MINUTE,
    max: 20,
    message: "Too many email checks. Please wait a minute and try again.",
});
const loginLimiter = createRateLimiter({
    windowMs: 5 * MINUTE,
    max: 60,
    message: "Too many login attempts. Please wait a few minutes and try again.",
});
const accountLoginLimiter = createRateLimiter({
    windowMs: 15 * MINUTE,
    max: 10,
    message: "Too many login attempts for this account. Wait 15 minutes, or choose Forgot password.",
    keyFn: (req) => `${req.ip}|${canonicalEmail(req.body?.email)}`,
});
const sendLimiter = createRateLimiter({
    windowMs: 15 * MINUTE,
    max: 40,
    message: "Too many requests for codes. Please wait a few minutes and try again.",
});
const codeLimiter = createRateLimiter({
    windowMs: 10 * MINUTE,
    max: 60,
    message: "Too many attempts. Please wait a few minutes and try again.",
});

// Old page addresses open the React pages.
router.get("/register", Auth.RegisterForm);
router.get("/login", Auth.LoginForm);

router.get("/api/auth/me", Auth.Me);
router.post(
    "/api/auth/login",
    loginLimiter,
    accountLoginLimiter,
    validateBody(loginSchema),
    wrapAsync(Auth.Login)
);
router.post("/api/auth/logout", Auth.Logout);

// Sign up: 1) send a code  2) the right code creates the account.
router.post("/api/auth/check-email", checkEmailLimiter, wrapAsync(Registration.CheckEmail));
router.post("/api/auth/register", sendLimiter, validateBody(userSchema), wrapAsync(Registration.Register));
router.get("/api/auth/verification", wrapAsync(Registration.GetVerification));
router.delete("/api/auth/verification", wrapAsync(Registration.CancelVerification));
router.post("/api/auth/verification/resend", sendLimiter, wrapAsync(Registration.ResendCode));
router.post(
    "/api/auth/verification/verify",
    codeLimiter,
    validateBody(codeSchema),
    wrapAsync(Registration.VerifyCode)
);

// Forgot password. Kept apart from sign-up codes on purpose.
router.post(
    "/api/auth/forgot-password",
    sendLimiter,
    validateBody(forgotPasswordSchema),
    wrapAsync(PasswordReset.ForgotPassword)
);
router.get("/api/auth/password-reset", wrapAsync(PasswordReset.GetReset));
router.post("/api/auth/password-reset/resend", sendLimiter, wrapAsync(PasswordReset.ResendReset));
router.post(
    "/api/auth/password-reset/verify",
    codeLimiter,
    validateBody(codeSchema),
    wrapAsync(PasswordReset.VerifyReset)
);
router.post(
    "/api/auth/reset-password",
    codeLimiter,
    validateBody(resetPasswordSchema),
    wrapAsync(PasswordReset.ResetPassword)
);

module.exports = router;
