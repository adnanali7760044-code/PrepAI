
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const { redirectToReact } = require("../utils/reactFrontend.js");

function getPublicProfile(user) {
    return {
        id: user._id,
        name: user.name,
        email: user.email,
        college: user.college,
        branch: user.branch,
        semester: user.semester,
        skills: user.skills,
        targetRole: user.targetRole,
    };
}

function wantsJson(req) {
    return (
        req.originalUrl.startsWith("/api/") ||
        (req.accepts("json") && !req.accepts("html"))
    );
}

module.exports.DisplayProfile = (req, res) => {
    // React frontend requests JSON.
    if (wantsJson(req)) {
        return res.json({
            user: getPublicProfile(req.user)
        });
    }

    return redirectToReact(res, "/profile");
};

module.exports.UpdateProfile = wrapAsync(async (req, res) => {
    const {
        name,
        college,
        branch,
        semester,
        skills,
        targetRole
    } = req.body;

    const cleanedName = (name || "").trim();
    const cleanedCollege = (college || "").trim();

    const cleanedSkills = Array.isArray(skills)
        ? skills.map(skill => String(skill).trim()).filter(Boolean)
        : (skills || "")
            .split(",")
            .map(skill => skill.trim())
            .filter(Boolean);

    const cleanedBranch = (branch || "").trim();
    const cleanedTargetRole = (targetRole || "").trim();
    const cleanedSemester = Number(semester);

    const isValidSemester =
        Number.isInteger(cleanedSemester) &&
        cleanedSemester >= 1 &&
        cleanedSemester <= 8;

    if (
        !cleanedName ||
        !cleanedCollege ||
        !cleanedBranch ||
        !isValidSemester ||
        cleanedSkills.length === 0 ||
        !cleanedTargetRole
    ) {
        const message =
            "Please complete all profile fields with valid information.";

        if (wantsJson(req)) {
            return res.status(400).json({ message });
        }

        return res.status(400).type("text/plain").send(message);
    }

    const user = await User.findById(req.user._id);

    if (!user) {
        if (wantsJson(req)) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        return res.status(404).send("User not found.");
    }

    user.name = cleanedName;
    user.college = cleanedCollege;
    user.branch = cleanedBranch;
    user.semester = cleanedSemester;
    user.skills = cleanedSkills;
    user.targetRole = cleanedTargetRole;

    await user.save();

    if (wantsJson(req)) {
        return res.json({
            message: "Your profile has been updated successfully.",
            user: getPublicProfile(user)
        });
    }

    req.flash(
        "success",
        "Your profile has been updated successfully."
    );

    return redirectToReact(res, "/dashboard");
});
