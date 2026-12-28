const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync");
const { isloggedIn } = require("../middlewares");
const AptitudeController = require("../controllers/aptitude.js");
const {
    APTITUDE_CATEGORIES,
    APTITUDE_COUNTS,
    APTITUDE_QUESTION_TYPES,
    APTITUDE_TOPICS,
    DIFFICULTIES,
    TIME_LIMITS,
} = require("../utils/practiceOptions");
const { redirectToReact } = require("../utils/reactFrontend.js");


// Display the quiz setup page.
router.get(
    "/",
    isloggedIn,
    (req, res) => {
        if (req.originalUrl.startsWith("/api/")) {
            return res.json({
                success: true,
                topics: APTITUDE_TOPICS,
                categories: APTITUDE_CATEGORIES,
                difficulties: DIFFICULTIES,
                questionTypes: APTITUDE_QUESTION_TYPES,
                questionCounts: APTITUDE_COUNTS,
                timeLimits: TIME_LIMITS,
            });
        }

        return redirectToReact(res, "/aptitude");
    }
);

// Generate and save a new quiz.
router.post(
    "/generate",
    isloggedIn,
    AptitudeController.AptitudeGenerate
);

// Display the logged-in user's completed quiz history.
router.get(
    "/history",
    isloggedIn,
   AptitudeController.AptitudeHistory
);


// Display a quiz without exposing the correct answers.
router.get(
    "/:id",
    isloggedIn,
    AptitudeController.AptitudeWithoutAns 
);

// Submit answers and calculate the score on the server.
router.post(
    "/:id/submit",
    isloggedIn,
    AptitudeController.AptitudeCalculateScore
);

// Practice mode: check one answer immediately (the answer is then locked).
router.post(
    "/:id/check",
    isloggedIn,
    AptitudeController.CheckAnswer
);

// Display the completed quiz result and explanations.
router.get(
    "/:id/result",
    isloggedIn,
   AptitudeController.DisplayResult 
);

 // Delete a completed quiz from the user's history.
router.delete(
    "/:id",
    isloggedIn,
    wrapAsync(AptitudeController.DeleteAptitudeHistory)
);

module.exports = router;
