const express = require("express");
const router = express.Router();
const { isloggedIn } = require("../middlewares");
  
const CodPractiseController = require("../controllers/coding.js");
const { createRateLimiter } = require("../utils/rateLimit.js");

// Code execution uses an external sandbox with a daily quota, so cap bursts.
const runLimiter = createRateLimiter({
    windowMs: 60 * 1000,
    max: 20,
    keyFn: (req) => `run:${req.user?._id || req.ip}`,
    message: "You're running code very quickly. Please wait a few seconds and try again.",
});
const submitLimiter = createRateLimiter({
    windowMs: 60 * 1000,
    max: 10,
    keyFn: (req) => `submit:${req.user?._id || req.ip}`,
    message: "Too many submissions in a minute. Please wait a moment and try again.",
});

 

// Coding Practice home page
router.get(
    "/",
    isloggedIn,
    CodPractiseController.CodingHomePage,
);

// Generate and save a numbered set of coding problems
router.post(
    "/generate",
    isloggedIn,
    CodPractiseController.GenerateProblems,
);

// Which coding features this server has (AI generation, code execution).
router.get("/capabilities", isloggedIn, CodPractiseController.Capabilities);

// Run code with custom input in the sandbox.
router.post("/run", isloggedIn, runLimiter, CodPractiseController.RunCode);

// View every problem in one generated set.

router.get(
    "/set/:batchId",
    isloggedIn,
   CodPractiseController.ProblemsSets,
);

// Coding history
router.get(
    ["/history", "/history/list"],
    isloggedIn,
    CodPractiseController.HistoryPage
);

// Save a coding attempt and display the reference solution
router.post(
    "/:id/submit",
    isloggedIn,
    submitLimiter,
   CodPractiseController.ProblemsPage,
);


// Reveal the reference solution without saving a new attempt
router.post(
    "/:id/solution",
    isloggedIn,
   CodPractiseController.RevealSolution,
);



/* DELETE ONE SAVED CODING QUESTION */
router.post("/:id/delete", isloggedIn, CodPractiseController.DeleteProblems);


/* DELETE ONE SAVED CODING ATTEMPT */
router.post("/attempts/:attemptId/delete", isloggedIn, CodPractiseController.DeleteSavedAttempt);



// View an individual coding problem
router.get(
    "/:id",
    isloggedIn,
    CodPractiseController.ViewIndividualProblem 
);

module.exports = router;