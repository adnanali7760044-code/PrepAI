// Runs at every start, after connecting to MongoDB. Safe to repeat. It never
// deletes an account and never changes a password.

const User = require("../models/user.js");
const { PendingRegistration, PasswordReset, EmailSendLimit } = require("../models/emailCode.js");
const { canonicalEmail } = require("./email.js");
const ExpressError = require("./expressError.js");

const CANONICAL_INDEX = "emailCanonical_unique";

async function listIndexes() {
    try {
        return await User.collection.indexes();
    } catch (error) {
        if (error.code === 26) return []; // The collection doesn't exist yet.
        throw error;
    }
}

async function prepareAccounts() {
    // Creates the ordinary indexes, including unique `email` and the ones that
    // delete expired sign-ups and codes.
    await Promise.all([User, PendingRegistration, PasswordReset, EmailSendLimit].map((model) => model.init()));

    // Older accounts: store the Gmail-aware email used to find duplicates.
    const missing = await User.find({ emailCanonical: { $exists: false } }).select("email");
    for (const user of missing) {
        await User.updateOne({ _id: user._id }, { $set: { emailCanonical: canonicalEmail(user.email) } });
    }
    if (missing.length) console.log(`Accounts: stored canonical emails for ${missing.length} older account(s).`);

    const indexes = await listIndexes();
    // Left over from Google sign-in, which was removed in round 6.
    if (indexes.some((index) => index.name === "googleId_1")) {
        await User.collection.dropIndex("googleId_1");
    }

    if (!indexes.some((index) => index.name === CANONICAL_INDEX)) {
        const duplicates = await User.aggregate([
            { $match: { emailCanonical: { $type: "string" } } },
            { $group: { _id: "$emailCanonical", count: { $sum: 1 } } },
            { $match: { count: { $gt: 1 } } },
        ]);

        if (duplicates.length) {
            console.warn(
                `Accounts: ${duplicates.length} mailbox(es) have more than one account, so the unique index on emailCanonical wasn't created. ` +
                    "New duplicates are still refused. Merge or remove the extra accounts, then restart."
            );
        } else {
            // The old index on the same field wasn't unique.
            if (indexes.some((index) => index.name === "emailCanonical_1")) {
                await User.collection.dropIndex("emailCanonical_1");
            }
            await User.collection.createIndex(
                { emailCanonical: 1 },
                {
                    name: CANONICAL_INDEX,
                    unique: true,
                    partialFilterExpression: { emailCanonical: { $type: "string" } },
                }
            );
        }
    }

    const [withoutPassword, unverified] = await Promise.all([
        User.countDocuments({ hash: { $exists: false } }),
        User.countDocuments({ emailVerified: { $ne: true } }),
    ]);
    if (withoutPassword) {
        console.log(
            `Accounts: ${withoutPassword} account(s) have no password because they used Google sign-in. Their data is kept. ` +
                "They can set a password with \"Forgot password\" on the login page."
        );
    }
    if (unverified) {
        console.log(`Accounts: ${unverified} older account(s) haven't verified their email. They get a code when they next log in.`);
    }

    return { withoutPassword, unverified };
}

// Resolves when the duplicate-account protection is in place.
let ready = null;

function startAccountSetup() {
    ready = prepareAccounts();
    ready.catch(() => {});
    return ready;
}

async function accountsReady() {
    if (!ready) throw new ExpressError(503, "PrepAI is still starting. Please try again in a few seconds.");
    await ready;
}

module.exports = { accountsReady, prepareAccounts, startAccountSetup };
