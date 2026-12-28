// HTML emails. Mail apps ignore modern CSS, so these use simple tables and
// inline styles. Playfair Display can't be loaded in most of them; Georgia is
// the closest font that is always available.

const SERIF = "'Playfair Display', Georgia, 'Times New Roman', serif";
const MONO = "'JetBrains Mono', Consolas, Menlo, monospace";

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function layout({ title, body }) {
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background:#ececef;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ececef;">
<tr><td align="center" style="padding:32px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #d5d7dc;border-radius:18px;overflow:hidden;">
<tr><td style="background:#050505;padding:26px 32px;border-bottom:3px solid #a3a9b2;">
<span style="font-family:${SERIF};font-size:28px;font-weight:600;color:#f5f5f7;">PrepAI</span><br>
<span style="font-family:${SERIF};font-size:14px;color:#b9bec7;">Placement preparation</span>
</td></tr>
<tr><td style="padding:32px;font-family:${SERIF};font-size:17px;line-height:1.6;color:#1b1c20;">
${body}
</td></tr>
<tr><td style="padding:20px 32px;background:#f6f6f8;border-top:1px solid #e3e4e8;font-family:${SERIF};font-size:13px;line-height:1.5;color:#5b5e66;">
This is an automatic message from PrepAI. Please don't reply to it.
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

function codeBox(code) {
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0;">
<tr><td align="center" style="background:#050505;border:1px solid #a3a9b2;border-radius:14px;padding:22px 8px;">
<span style="font-family:${MONO};font-size:36px;font-weight:700;letter-spacing:10px;color:#ffffff;">${code}</span>
</td></tr>
</table>`;
}

const EXPIRY = "This code expires in 10 minutes.";
const PRIVATE = "Never share this code with anyone. PrepAI will never ask you for it by phone, message or email.";

function verificationEmail({ name, code, existingAccount = false }) {
    const intro = existingAccount
        ? "Use the verification code below to confirm your email address and log in."
        : "We're excited to have you join our placement preparation platform.";
    const action = existingAccount ? "" : "Use the verification code below to complete your registration.";
    const ignore = existingAccount
        ? "If you didn't try to log in to PrepAI, someone else knows your password. Choose Forgot password on the login page to change it."
        : "If you didn't sign up for PrepAI, you can ignore this email. No account is created without this code.";
    const heading = existingAccount ? "Verify your email address" : "Welcome to PrepAI!";
    const hello = `Hi ${name || "there"},`;

    return {
        subject: "Verify your email address | PrepAI",
        text: [heading, hello, intro, action, `Your code: ${code}`, EXPIRY, PRIVATE, ignore].filter(Boolean).join("\n\n"),
        html: layout({
            title: "Verify your email address",
            body: `<h1 style="margin:0 0 16px;font-size:27px;line-height:1.25;font-weight:600;color:#050505;">${heading}</h1>
<p style="margin:0 0 14px;">${escapeHtml(hello)}</p>
<p style="margin:0 0 14px;">${intro}</p>
${action ? `<p style="margin:0;">${action}</p>` : ""}
${codeBox(code)}
<p style="margin:0 0 14px;"><strong>${EXPIRY}</strong></p>
<p style="margin:0 0 14px;">${PRIVATE}</p>
<p style="margin:0;font-size:15px;color:#5b5e66;">${ignore}</p>`,
        }),
    };
}

function passwordResetEmail({ name, code }) {
    const hello = `Hi ${name || "there"},`;
    const intro = "We received a request to reset your PrepAI password. Use this code to choose a new one.";
    const ignore = "If you didn't ask for this, you can ignore this email. Your password stays the same.";

    return {
        subject: "Reset your password | PrepAI",
        text: [hello, intro, `Your code: ${code}`, EXPIRY, PRIVATE, ignore].join("\n\n"),
        html: layout({
            title: "Reset your password",
            body: `<h1 style="margin:0 0 16px;font-size:27px;line-height:1.25;font-weight:600;color:#050505;">Reset your password</h1>
<p style="margin:0 0 14px;">${escapeHtml(hello)}</p>
<p style="margin:0;">${intro}</p>
${codeBox(code)}
<p style="margin:0 0 14px;"><strong>${EXPIRY}</strong></p>
<p style="margin:0 0 14px;">${PRIVATE}</p>
<p style="margin:0;font-size:15px;color:#5b5e66;">${ignore}</p>`,
        }),
    };
}

function passwordChangedEmail({ name, changedAt = new Date() }) {
    const hello = `Hi ${name || "there"},`;
    const when = `${changedAt.toISOString().slice(0, 16).replace("T", " ")} UTC`;
    const intro = `Your PrepAI password was changed on ${when}. You have been logged out on every device.`;
    const warning = "If this wasn't you, choose Forgot password on the PrepAI login page now, and change the password of this email account too.";

    return {
        subject: "Your password was changed | PrepAI",
        text: [hello, intro, warning].join("\n\n"),
        html: layout({
            title: "Your password was changed",
            body: `<h1 style="margin:0 0 16px;font-size:27px;line-height:1.25;font-weight:600;color:#050505;">Your password was changed</h1>
<p style="margin:0 0 14px;">${escapeHtml(hello)}</p>
<p style="margin:0 0 14px;">${intro}</p>
<p style="margin:0;">${warning}</p>`,
        }),
    };
}

module.exports = { passwordChangedEmail, passwordResetEmail, verificationEmail };
