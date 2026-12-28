const express = require("express"); 
const router = express.Router();
const { isloggedIn } = require("../middlewares"); 
const InterviewController = require("../controllers/techinterview.js");
const options = require("../utils/practiceOptions");
const { redirectToReact } = require("../utils/reactFrontend.js");

// Interview setup page
router.get("/", isloggedIn, (req, res) => {
    if (req.originalUrl.startsWith("/api/")) {
        return res.json({
            success: true,
            subjects: options.TECHNICAL_SUBJECTS,
            difficulties: options.DIFFICULTIES,
            questionCounts: options.INTERVIEW_COUNTS,
            roles: options.TARGET_ROLES,
            companies: options.TARGET_COMPANIES,
            durations: options.INTERVIEW_DURATIONS,
            modes: options.INTERVIEW_MODES,
            formats: options.TECHNICAL_FORMATS,
        });
    }

    return redirectToReact(res, "/interview/technical");
});



// Generate a new interview
router.post(
    "/generate",
    isloggedIn,
    InterviewController.GenerateInterview,
);


// Interview history - keep this before /:id
router.get(
    "/history",
    isloggedIn,
    InterviewController.InterviewHistory,
);



// Display an interview
router.get(
    "/:id",
    isloggedIn,
   InterviewController.DisplayInterview,
);



// Practice mode: key points for one question
router.post(
    "/:id/hint",
    isloggedIn,
    InterviewController.InterviewHint,
);

// Practice mode: check one multiple-choice answer
router.post(
    "/:id/check",
    isloggedIn,
    InterviewController.CheckInterviewAnswer,
);

// Ask the AI again for answers that only got the basic check
router.post(
    "/:id/feedback",
    isloggedIn,
    InterviewController.RetryAiFeedback,
);

// Submit and evaluate answers
router.post(
    "/:id/submit",
    isloggedIn,
    InterviewController.InterviewEvaluate,
);



// Display evaluated results
router.get(
    "/:id/result",
    isloggedIn,
   InterviewController.InterviewResult, 
);

// Delete an interview from history
router.delete(
    "/:id",
    isloggedIn,
    InterviewController.DeleteInterview
);

module.exports = router;
