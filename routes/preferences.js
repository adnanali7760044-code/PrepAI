const express = require("express");

const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const { isloggedIn } = require("../middlewares.js");
const { getOptionsCatalog } = require("../utils/practiceOptions.js");
const {
    DEFAULT_PREFERENCES,
    getUserPreferences,
    sanitizePreferences,
} = require("../utils/preferences.js");

const router = express.Router();

// Every dropdown option the app offers (public, no login needed).
router.get("/api/options", (req, res) => {
    res.json({ success: true, options: getOptionsCatalog() });
});

// The logged-in user's saved practice preferences.
router.get("/api/preferences", isloggedIn, (req, res) => {
    res.json({
        success: true,
        preferences: getUserPreferences(req.user),
        defaults: DEFAULT_PREFERENCES,
    });
});

// Save preferences. Unknown keys and invalid values are ignored.
router.put(
    "/api/preferences",
    isloggedIn,
    wrapAsync(async (req, res) => {
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ success: false, message: "Account not found." });
        }

        const next = sanitizePreferences(req.body?.preferences ?? req.body, getUserPreferences(user));
        user.preferences = next;
        await user.save();

        res.json({
            success: true,
            message: "Preferences saved.",
            preferences: next,
        });
    })
);

module.exports = router;
