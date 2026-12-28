const nodemailer = require("nodemailer");
const {
    passwordChangedEmail,
    passwordResetEmail,
    verificationEmail,
} = require("./emailTemplates.js");

// Sends real email over SMTP. Works with Gmail (App Password), Brevo and most
// other providers. Settings come from the backend .env file only:
//
//   SMTP_HOST=smtp.gmail.com
//   SMTP_PORT=465
//   SMTP_USER=yourproject@gmail.com
//   SMTP_PASSWORD=<16-character Gmail App Password>
//   EMAIL_FROM="PrepAI <yourproject@gmail.com>"
//
// Without them nobody can sign up, and the app says so. It never pretends
// that an email was sent.

let transporter;
let activePort;

// Failures to connect at all, as opposed to a refused login or message.
const CONNECTION_ERRORS = ["ECONNECTION", "ETIMEDOUT", "ESOCKET", "ECONNREFUSED", "ECONNRESET", "EHOSTUNREACH", "ENETUNREACH"];
// Most providers accept mail on both ports, and some networks block one.
const OTHER_PORT = { 465: 587, 587: 465 };

function getSettings() {
    const host = (process.env.SMTP_HOST || "").trim();
    const user = (process.env.SMTP_USER || "").trim();
    // SMTP_PASS and MAIL_FROM are the names used before round 6.
    let pass = (process.env.SMTP_PASSWORD || process.env.SMTP_PASS || "").trim();
    // Google shows App Passwords with spaces, but they aren't part of it.
    if (/(^|\.)gmail\.com$/i.test(host)) pass = pass.replace(/\s+/g, "");
    return {
        host,
        user,
        pass,
        port: Number(process.env.SMTP_PORT || 465),
        from: (process.env.EMAIL_FROM || process.env.MAIL_FROM || "").trim() || `PrepAI <${user}>`,
    };
}

// The settings that are still empty, so setup messages can name them.
function getMissingEmailSettings() {
    const { host, user, pass } = getSettings();
    return [!host && "SMTP_HOST", !user && "SMTP_USER", !pass && "SMTP_PASSWORD"].filter(Boolean);
}

function isEmailConfigured() {
    return getMissingEmailSettings().length === 0;
}

function getTransporter(port = activePort || getSettings().port) {
    if (!isEmailConfigured()) {
        const error = new Error(`Email isn't set up. Missing in .env: ${getMissingEmailSettings().join(", ")}.`);
        error.code = "EMAIL_NOT_CONFIGURED";
        throw error;
    }

    if (!transporter || activePort !== port) {
        const { host, user, pass } = getSettings();
        activePort = port;
        const isLocal = ["localhost", "127.0.0.1"].includes(host);
        transporter = nodemailer.createTransport({
            host,
            port,
            secure: port === 465,
            // On other ports, refuse to send the password without encryption.
            requireTLS: port !== 465 && !isLocal,
            auth: { user, pass },
            connectionTimeout: 10_000,
            greetingTimeout: 10_000,
            socketTimeout: 20_000,
            disableFileAccess: true,
            disableUrlAccess: true,
        });
    }

    return transporter;
}

// Forgets the connection, so the next email uses the current settings.
function resetTransporter() {
    transporter = undefined;
    activePort = undefined;
}

const isCertificateError = (error) =>
    /self[- ]signed certificate|unable to (verify|get) .*certificate|certificate has expired|altname/i.test(error.message || "");

// What the mail provider answered, without addresses.
function getProviderReply(error) {
    return String(error.response || "").replace(/\s+/g, " ").replace(/[^\s<>]+@[^\s<>]+/g, "[address]").trim().slice(0, 220);
}

// The reason in plain words, for the backend window and `npm run check`.
function explainEmailError(error) {
    if (error.code === "EMAIL_NOT_CONFIGURED") return error.message;
    if (isCertificateError(error)) {
        return "A program on this computer or network is intercepting the secure connection to the email server. This is often the \"mail shield\" of an antivirus program. Turn that feature off, or try another network.";
    }
    if (error.code === "EAUTH") {
        return "The email provider rejected SMTP_USER or SMTP_PASSWORD. For Gmail, SMTP_PASSWORD must be a 16-character App Password created in the same account as SMTP_USER.";
    }
    if (error.code === "EDNS") return "Couldn't find the email server. Check SMTP_HOST and the internet connection.";
    if (CONNECTION_ERRORS.includes(error.code)) {
        return "Couldn't connect to the email server on port 465 or 587. The network may block email (common on college Wi-Fi). Try a mobile hotspot.";
    }
    if (error.code === "EENVELOPE") return "The email provider refused the sender or the recipient address.";
    return `The email provider refused the message${error.responseCode ? ` (${error.responseCode})` : ""}.`;
}

// Logs why sending failed. Never logs the message itself: it holds the code.
function logEmailError(label, error) {
    console.error(`${label}: ${explainEmailError(error)}`);
    const reply = getProviderReply(error);
    if (reply) console.error(`    The provider said: ${reply}`);
}

// Runs a mail action. If the port can't be reached, tries the other one, and
// keeps using whichever worked.
async function withTransport(action) {
    const mail = getTransporter();
    const port = activePort;
    try {
        return await action(mail);
    } catch (error) {
        const other = OTHER_PORT[port];
        if (!other || isCertificateError(error) || !CONNECTION_ERRORS.includes(error.code)) throw error;
        try {
            return await action(getTransporter(other));
        } catch (secondError) {
            // Go back to the configured port, unless the second one answered.
            if (CONNECTION_ERRORS.includes(secondError.code)) {
                resetTransporter();
                throw error;
            }
            throw secondError;
        }
    }
}

async function send(to, message) {
    await withTransport((mail) => mail.sendMail({ from: getSettings().from, to, ...message }));
}

const sendVerificationCode = ({ to, ...data }) => send(to, verificationEmail(data));
const sendPasswordResetCode = ({ to, ...data }) => send(to, passwordResetEmail(data));
const sendPasswordChangedNotice = ({ to, ...data }) => send(to, passwordChangedEmail(data));

// Connects and signs in to the provider without sending anything.
async function verifyEmailConnection() {
    await withTransport((mail) => mail.verify());
}

// Tests the settings when the server starts or .env changes, so a problem shows
// up in the backend window right away and not when somebody needs a code.
async function reportEmailStatus() {
    if (!isEmailConfigured()) {
        console.warn(`Email isn't set up (missing: ${getMissingEmailSettings().join(", ")}). Nobody can sign up or reset a password until it is.`);
        return false;
    }
    try {
        await verifyEmailConnection();
        console.log(`Email is ready: logged in to ${getSettings().host} on port ${activePort}.`);
        return true;
    } catch (error) {
        logEmailError("Email is NOT working", error);
        return false;
    }
}

module.exports = {
    explainEmailError,
    getProviderReply,
    getMissingEmailSettings,
    isEmailConfigured,
    logEmailError,
    reportEmailStatus,
    resetTransporter,
    sendPasswordChangedNotice,
    sendPasswordResetCode,
    sendVerificationCode,
    verifyEmailConnection,
};
