// Email helpers shared by registration, login and the "check email" API.
//
// These helpers only look at the *format* of an address. They never claim that
// a mailbox exists. Ownership is proven separately, with a code we email.

// Practical format check (RFC 5322 is far looser than what real providers accept).
const EMAIL_PATTERN =
    /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

const GMAIL_DOMAINS = new Set(["gmail.com", "googlemail.com"]);

// Common misspellings of popular domains, used for a "Did you mean ...?" hint.
const DOMAIN_TYPOS = {
    "gmail.co": "gmail.com",
    "gmail.cm": "gmail.com",
    "gmail.con": "gmail.com",
    "gmail.om": "gmail.com",
    "gmai.com": "gmail.com",
    "gmial.com": "gmail.com",
    "gamil.com": "gmail.com",
    "gmaill.com": "gmail.com",
    "gnail.com": "gmail.com",
    "gmail.in": "gmail.com",
    "yahoo.co": "yahoo.com",
    "yaho.com": "yahoo.com",
    "hotmial.com": "hotmail.com",
    "hotmail.co": "hotmail.com",
    "outlok.com": "outlook.com",
    "outlook.co": "outlook.com",
};

function normalizeEmail(email) {
    return typeof email === "string" ? email.trim().toLowerCase() : "";
}

function isValidEmail(email) {
    const value = normalizeEmail(email);

    if (!value || value.length > 254) return false;

    const [local] = value.split("@");
    if (!local || local.length > 64) return false;
    if (local.startsWith(".") || local.endsWith(".") || local.includes("..")) {
        return false;
    }

    return EMAIL_PATTERN.test(value);
}

function getDomain(email) {
    const value = normalizeEmail(email);
    const at = value.lastIndexOf("@");
    return at === -1 ? "" : value.slice(at + 1);
}

function isGmailAddress(email) {
    return isValidEmail(email) && GMAIL_DOMAINS.has(getDomain(email));
}

// Gmail ignores dots and anything after "+" in the local part, and treats
// googlemail.com as gmail.com. So "John.Doe+x@googlemail.com" and
// "johndoe@gmail.com" are the same mailbox. Used to stop duplicate accounts.
function canonicalEmail(email) {
    const value = normalizeEmail(email);
    if (!isValidEmail(value)) return value;

    const domain = getDomain(value);
    if (!GMAIL_DOMAINS.has(domain)) return value;

    const local = value.slice(0, value.lastIndexOf("@"));
    const base = local.split("+")[0].replace(/\./g, "");
    return `${base}@gmail.com`;
}

function suggestEmail(email) {
    const value = normalizeEmail(email);
    const at = value.lastIndexOf("@");
    if (at === -1) return null;

    const fixed = DOMAIN_TYPOS[value.slice(at + 1)];
    return fixed ? `${value.slice(0, at)}@${fixed}` : null;
}

// One object describing an address, used by the API and the forms.
function describeEmail(email) {
    const value = normalizeEmail(email);
    const valid = isValidEmail(value);

    return {
        email: value,
        valid,
        isGmail: valid && GMAIL_DOMAINS.has(getDomain(value)),
        suggestion: suggestEmail(value),
    };
}

function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

module.exports = {
    canonicalEmail,
    describeEmail,
    escapeRegExp,
    getDomain,
    isGmailAddress,
    isValidEmail,
    normalizeEmail,
    suggestEmail,
};
