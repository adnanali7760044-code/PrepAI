// Same rules as the server (schema.js and utils/email.js), so feedback is
// instant. The server checks everything again.
const EMAIL_PATTERN =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

export function isValidEmailFormat(value) {
  const email = value.trim();
  if (!email || email.length > 254) return false;
  const local = email.split("@")[0] || "";
  if (local.startsWith(".") || local.endsWith(".") || local.includes("..")) return false;
  return EMAIL_PATTERN.test(email);
}

// Common misspellings, so a code isn't sent to an address nobody reads.
// The same list is in utils/email.js on the server.
const DOMAIN_TYPOS = {
  "gmail.co": "gmail.com",
  "gmail.cm": "gmail.com",
  "gmail.con": "gmail.com",
  "gmail.om": "gmail.com",
  "gmail.in": "gmail.com",
  "gmai.com": "gmail.com",
  "gmial.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gmaill.com": "gmail.com",
  "gnail.com": "gmail.com",
  "yahoo.co": "yahoo.com",
  "yaho.com": "yahoo.com",
  "hotmial.com": "hotmail.com",
  "hotmail.co": "hotmail.com",
  "outlok.com": "outlook.com",
  "outlook.co": "outlook.com",
};

export function suggestEmail(value) {
  const email = value.trim().toLowerCase();
  const at = email.lastIndexOf("@");
  const fixed = at > 0 && DOMAIN_TYPOS[email.slice(at + 1)];
  return fixed ? `${email.slice(0, at)}@${fixed}` : null;
}

export const EMAIL_ERROR = "Enter a valid email address, like name@gmail.com.";

export const PASSWORD_RULES = [
  { label: "8 or more characters", test: (value) => value.length >= 8 },
  { label: "A letter", test: (value) => /[A-Za-z]/.test(value) },
  { label: "A number", test: (value) => /[0-9]/.test(value) },
];

export function isStrongPassword(value) {
  return value.length <= 128 && PASSWORD_RULES.every((rule) => rule.test(value));
}

export const EMPTY_CODE = ["", "", "", "", "", ""];
