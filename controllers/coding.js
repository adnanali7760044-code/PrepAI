const mongoose = require("mongoose");
const { randomUUID } = require("crypto");

const CodingAttempt = require("../models/codingAttempt");
const CodingProblem = require("../models/codingProblem");
const { generateCodingProblem, isAiConfigured } = require("../utils/gemini");
const { logAiError, getAiUserMessage } = require("../utils/aiErrors");
const ExpressError = require("../utils/expressError");
const wrapAsync = require("../utils/wrapAsync");
const { redirectToReact } = require("../utils/reactFrontend");
const {
    CODING_CATEGORIES,
    CODING_COUNTS,
    CODING_LANGUAGES,
    CODING_TOPICS,
    DIFFICULTIES,
    TIME_LIMITS,
} = require("../utils/practiceOptions");
const { pickFromBank } = require("../utils/questionBank");
const {
    ExecutionError,
    describeProvider,
    isExecutionConfigured,
    outputsMatch,
    runBatch,
    runCode,
} = require("../utils/codeRunner");

const TOPICS = CODING_TOPICS;
const LANGUAGES = CODING_LANGUAGES;
const CATEGORY_VALUES = CODING_CATEGORIES.map((item) => item.value);

// Grace period after a test-mode time limit, for network delays.
const DEADLINE_GRACE_MS = 30 * 1000;

// React requests JSON; regular browser requests are handed off to React.
function wantsJson(req) {
    return (
        req.originalUrl.startsWith("/api/") ||
        req.accepts(["html", "json"]) === "json"
    );
}

function getDeadline(problem) {
    if (!problem.timeLimit || !problem.createdAt) return null;
    return new Date(new Date(problem.createdAt).getTime() + problem.timeLimit * 60 * 1000);
}

function isPastDeadline(problem) {
    const deadline = getDeadline(problem);
    return Boolean(deadline) && Date.now() > deadline.getTime() + DEADLINE_GRACE_MS;
}

// Never expose the reference solution or hidden test cases in ordinary
// problem responses.
function getPublicProblem(problem) {
    const data = problem.toObject
        ? problem.toObject()
        : { ...problem };

    const tests = Array.isArray(data.testCases) ? data.testCases : [];

    delete data.solution;
    delete data.__v;
    delete data.testCases;

    // The approach explains the method, so in test mode it stays hidden until
    // the solution unlocks. In practice mode it's offered as an optional hint.
    if (data.mode === "test") delete data.explanation;

    data.sampleTests = tests
        .filter((test) => !test.hidden)
        .map((test) => ({ input: test.input, output: test.output }));
    data.hiddenTestCount = tests.filter((test) => test.hidden).length;
    data.totalTestCount = tests.length;
    data.deadline = getDeadline(problem);

    return data;
}

// Return an attempt with its associated problem title when available.
function getPublicAttempt(attempt) {
    const data = attempt.toObject
        ? attempt.toObject()
        : { ...attempt };

    delete data.__v;

    return data;
}

async function getBatchProblems(userId, batchId) {
    if (!batchId) return [];

    return CodingProblem.find({
        user: userId,
        batchId,
    }).sort({ questionNumber: 1 });
}

// Re-computes expected outputs by running the AI's Python reference solution
// in the sandbox. Only used when VERIFY_AI_TESTS=true and Judge0 is set up.
async function verifyGeneratedProblem(problem) {
    if (!problem.referenceSolutionPython) return null;

    const inputs = [problem.sampleInput, ...problem.testCases.map((test) => test.input)];
    const results = await runBatch({
        language: "Python",
        source: problem.referenceSolutionPython,
        inputs,
    });

    if (results.some((result) => result.statusId !== 3)) return null;

    const [sample, ...rest] = results;
    return {
        ...problem,
        sampleOutput: sample.stdout.replace(/\s+$/, ""),
        testCases: problem.testCases.map((test, index) => ({
            input: test.input,
            output: rest[index].stdout.replace(/\s+$/, ""),
        })),
        verified: true,
    };
}

function toDocument(generated, base, index) {
    const examples = [
        {
            input: generated.sampleInput,
            output: generated.sampleOutput,
            explanation: generated.sampleExplanation,
        },
        ...(generated.extraExamples || []),
    ];

    const tests = generated.source === "bank"
        ? generated.testCases
        : [
            { input: generated.sampleInput, output: generated.sampleOutput, hidden: false },
            ...generated.testCases.map((test) => ({ ...test, hidden: true })),
        ];

    return {
        ...base,
        questionNumber: index + 1,
        title: generated.title,
        difficulty: generated.difficulty,
        category: generated.category || base.category,
        problemStatement: generated.description,
        inputFormat: generated.inputFormat,
        outputFormat: generated.outputFormat,
        examples,
        constraints: generated.constraints,
        starterCode: "",
        solution: generated.solution,
        solutionLanguage: generated.solutionLanguage || base.language,
        explanation: generated.approach,
        testCases: tests,
        source: generated.source || "ai",
        verified: Boolean(generated.verified),
    };
}

// Coding Practice home page.
module.exports.CodingHomePage = wrapAsync(async (req, res) => {
    const recentProblems = await CodingProblem.find({
        user: req.user._id,
    })
        .sort({ createdAt: -1 })
        .limit(6);

    const attemptCount = await CodingAttempt.countDocuments({
        user: req.user._id,
    });

    if (wantsJson(req)) {
        return res.json({
            topics: TOPICS,
            difficulties: DIFFICULTIES,
            languages: LANGUAGES,
            categories: CODING_CATEGORIES,
            counts: CODING_COUNTS,
            timeLimits: TIME_LIMITS,
            recentProblems: recentProblems.map(getPublicProblem),
            attemptCount,
            capabilities: {
                ai: isAiConfigured(),
                execution: isExecutionConfigured(),
                executionProvider: describeProvider(),
            },
        });
    }

    return redirectToReact(res, "/coding");
});

// Generate and save a numbered set of coding problems.
module.exports.GenerateProblems = wrapAsync(async (req, res) => {
    const {
        topic,
        difficulty,
        language,
        numberOfProblems,
        category = "Placement interview",
        mode = "practice",
    } = req.body;
    const count = Number(numberOfProblems);
    const timeLimit = Number(req.body.timeLimit ?? 0);

    if (
        !TOPICS.includes(topic) ||
        !DIFFICULTIES.includes(difficulty) ||
        !LANGUAGES.includes(language) ||
        !CODING_COUNTS.includes(count) ||
        !CATEGORY_VALUES.includes(category) ||
        !["practice", "test"].includes(mode) ||
        !TIME_LIMITS.includes(timeLimit)
    ) {
        throw new ExpressError(
            400,
            "Please select valid coding options."
        );
    }

    // Titles this learner already has for the topic, so new sets don't repeat them.
    const recent = await CodingProblem.find({ user: req.user._id, topic })
        .sort({ createdAt: -1 })
        .limit(40)
        .select("title");
    const avoidTitles = recent.map((problem) => problem.title);

    const notices = [];
    let problems = [];

    if (isAiConfigured()) {
        try {
            problems = (await generateCodingProblem(topic, difficulty, language, count, {
                category,
                avoidTitles,
            })).map((problem) => ({ ...problem, category, source: "ai", solutionLanguage: language }));
        } catch (error) {
            logAiError("AI coding generation failed", error);
            notices.push(
                `${getAiUserMessage(error, "AI generation failed this time.")} These problems come from PrepAI's offline question bank.`
            );
        }
    } else {
        notices.push("AI generation isn't set up on this server, so these problems come from PrepAI's offline question bank.");
    }

    // Optional: confirm AI expected outputs by running its reference solution.
    if (
        problems.length &&
        process.env.VERIFY_AI_TESTS === "true" &&
        isExecutionConfigured()
    ) {
        const verified = [];
        for (const problem of problems) {
            try {
                const checked = await verifyGeneratedProblem(problem);
                if (checked) verified.push(checked);
            } catch (error) {
                console.error("Test verification failed:", error.message);
                verified.push(problem);
            }
        }
        const dropped = problems.length - verified.length;
        if (dropped) {
            notices.push(`${dropped} AI problem${dropped === 1 ? " was" : "s were"} dropped because the test cases failed verification.`);
        }
        problems = verified;
    }

    // Top up from the question bank if the AI returned fewer than requested.
    if (problems.length < count) {
        const taken = new Set(problems.map((problem) => problem.title.toLowerCase()));
        const bank = pickFromBank({
            topic,
            difficulty,
            category,
            count: count - problems.length,
            excludeTitles: [...avoidTitles, ...taken],
        });
        const extra = bank.problems.filter((problem) => !taken.has(problem.title.toLowerCase()));
        if (problems.length && extra.length) {
            notices.push(`${extra.length} problem${extra.length === 1 ? " was" : "s were"} added from the offline question bank to complete the set.`);
        }
        problems = [...problems, ...extra];
        notices.push(...bank.notices);
    }

    if (!problems.length) {
        throw new ExpressError(
            502,
            "No coding problems could be prepared right now. Please try again."
        );
    }

    const batchId = randomUUID();
    const base = {
        user: req.user._id,
        batchId,
        topic,
        language,
        category,
        mode,
        timeLimit,
    };

    const savedProblems = await CodingProblem.insertMany(
        problems.map((problem, index) => toDocument(problem, base, index))
    );

    if (wantsJson(req)) {
        return res.status(201).json({
            message: "Coding problems generated successfully.",
            batchId,
            notices,
            problems: savedProblems.map(getPublicProblem),
        });
    }

    req.flash(
        "success",
        `${savedProblems.length} coding problem(s) generated successfully!`
    );

    return redirectToReact(
        res,
        `/coding?batchId=${encodeURIComponent(batchId)}`
    );
});

// Which coding features are available (AI generation, code execution).
module.exports.Capabilities = (req, res) => {
    res.json({
        success: true,
        ai: isAiConfigured(),
        execution: isExecutionConfigured(),
        executionProvider: describeProvider(),
        languages: LANGUAGES,
    });
};

// Run code once with custom input (the "Run" button).
module.exports.RunCode = wrapAsync(async (req, res) => {
    const { language, code, stdin = "", problemId } = req.body || {};

    if (problemId) {
        if (!mongoose.isValidObjectId(problemId)) {
            throw new ExpressError(400, "Invalid problem ID.");
        }
        const problem = await CodingProblem.findOne({ _id: problemId, user: req.user._id });
        if (!problem) {
            throw new ExpressError(404, "Coding problem not found.");
        }
        if (problem.mode === "test" && isPastDeadline(problem)) {
            throw new ExpressError(403, "Time is up for this assessment, so code can't be run any more.");
        }
    }

    try {
        const result = await runCode({ language, source: code, stdin });
        return res.json({ success: true, result });
    } catch (error) {
        if (error instanceof ExecutionError) {
            return res.status(error.statusCode).json({
                success: false,
                code: error.code,
                message: error.message,
            });
        }
        throw error;
    }
});

// View every problem in a generated set.
module.exports.ProblemsSets = wrapAsync(async (req, res) => {
    const problems = await CodingProblem.find({
        user: req.user._id,
        batchId: req.params.batchId,
    }).sort({ questionNumber: 1 });

    if (!problems.length) {
        throw new ExpressError(404, "Coding problem set not found.");
    }

    if (wantsJson(req)) {
        return res.json({
            batchId: req.params.batchId,
            problems: problems.map(getPublicProblem),
        });
    }

    return redirectToReact(
        res,
        `/coding?batchId=${encodeURIComponent(req.params.batchId)}`
    );
});

// Coding history.
module.exports.HistoryPage = wrapAsync(async (req, res) => {
    const problems = await CodingProblem.find({
        user: req.user._id,
    }).sort({ createdAt: -1 });

    const attempts = await CodingAttempt.find({
        user: req.user._id,
    })
        .populate("problem", "title")
        .sort({ createdAt: -1 });

    if (wantsJson(req)) {
        return res.json({
            problems: problems.map(getPublicProblem),
            attempts: attempts.map(getPublicAttempt),
        });
    }

    return redirectToReact(res, "/coding/history");
});

// Submit code: judge it against every test case (when execution is set up),
// save the attempt and reveal the reference solution.
module.exports.ProblemsPage = wrapAsync(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        throw new ExpressError(400, "Invalid problem ID.");
    }

    const problem = await CodingProblem.findOne({
        _id: req.params.id,
        user: req.user._id,
    });

    if (!problem) {
        throw new ExpressError(404, "Coding problem not found.");
    }

    const { submittedCode, notes = "" } = req.body;
    const language = req.body.language || problem.language;

    if (
        typeof submittedCode !== "string" ||
        !submittedCode.trim() ||
        submittedCode.length > 50000
    ) {
        throw new ExpressError(
            400,
            "Please enter valid code (maximum 50,000 characters)."
        );
    }

    if (!LANGUAGES.includes(language)) {
        throw new ExpressError(400, "Choose Python, C, C++, Java or JavaScript.");
    }

    if (typeof notes !== "string" || notes.length > 2000) {
        throw new ExpressError(
            400,
            "Notes must not exceed 2,000 characters."
        );
    }

    if (problem.mode === "test" && isPastDeadline(problem)) {
        throw new ExpressError(403, "Time is up for this assessment, so new submissions aren't accepted.");
    }

    // ---- Judge -----------------------------------------------------------
    const tests = (problem.testCases || []).slice(0, 20);
    let judge = {
        judged: false,
        verdict: "Not judged",
        passedCount: 0,
        totalCount: tests.length,
        results: [],
        message: null,
    };

    if (!tests.length) {
        judge.message = "This problem was created before automatic judging existed, so it has no test cases. Your code was saved.";
    } else if (!isExecutionConfigured()) {
        judge.message = "Code execution isn't set up on this server, so your code was saved but not run. Ask your admin to add a Judge0 URL to the backend .env file.";
    } else {
        try {
            const results = await runBatch({
                language,
                source: submittedCode,
                inputs: tests.map((test) => test.input),
            });

            let verdict = "Accepted";
            let passedCount = 0;
            const detailed = results.map((result, index) => {
                const test = tests[index];
                const ran = result.statusId === 3;
                const passed = ran && outputsMatch(result.stdout, test.output);
                if (passed) passedCount += 1;

                if (!passed && verdict === "Accepted") {
                    verdict = ran ? "Wrong answer" : result.status;
                }

                const entry = {
                    index: index + 1,
                    hidden: test.hidden,
                    passed,
                    status: passed ? "Passed" : ran ? "Wrong answer" : result.status,
                    time: result.time,
                    memory: result.memory,
                };

                // Details only for visible tests; hidden tests stay hidden.
                if (!test.hidden) {
                    entry.input = test.input;
                    entry.expected = test.output;
                    entry.actual = result.stdout;
                    entry.stderr = result.stderr.slice(0, 2000);
                }
                if (!ran && (result.compileOutput || result.stderr)) {
                    entry.error = (result.compileOutput || result.stderr).slice(0, 2000);
                }
                return entry;
            });

            judge = {
                judged: true,
                verdict,
                passedCount,
                totalCount: tests.length,
                results: detailed,
                message: null,
            };
        } catch (error) {
            if (!(error instanceof ExecutionError)) throw error;
            judge.message = `${error.message} Your code was saved but not judged.`;
        }
    }

    const attempt = await CodingAttempt.create({
        user: req.user._id,
        problem: problem._id,
        submittedCode,
        language,
        notes,
        judged: judge.judged,
        verdict: judge.verdict,
        passedCount: judge.passedCount,
        totalCount: judge.totalCount,
    });

    if (wantsJson(req)) {
        return res.status(201).json({
            message: judge.judged
                ? `${judge.verdict}: ${judge.passedCount} of ${judge.totalCount} tests passed.`
                : "Your coding attempt has been saved.",
            attempt: getPublicAttempt(attempt),
            judge,
            problem: {
                ...getPublicProblem(problem),
                solution: problem.solution,
                explanation: problem.explanation,
            },
        });
    }

    req.flash("success", "Your coding attempt has been saved!");

    return redirectToReact(
        res,
        `/coding/problem/${encodeURIComponent(problem._id)}?solution=1`
    );
});

// Reveal the reference solution without saving a new attempt.
// In test mode the solution unlocks only after a submission or when time is up.
module.exports.RevealSolution = wrapAsync(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        throw new ExpressError(400, "Invalid problem ID.");
    }

    const problem = await CodingProblem.findOne({
        _id: req.params.id,
        user: req.user._id,
    });

    if (!problem) {
        throw new ExpressError(404, "Coding problem not found.");
    }

    const previousAttempt = await CodingAttempt.findOne({
        user: req.user._id,
        problem: problem._id,
    }).sort({ createdAt: -1 });

    if (problem.mode === "test" && !previousAttempt && !isPastDeadline(problem)) {
        throw new ExpressError(
            403,
            "This is a test-mode set: the solution unlocks after you submit or when time runs out."
        );
    }

    if (wantsJson(req)) {
        return res.json({
            problem: {
                ...getPublicProblem(problem),
                solution: problem.solution,
                explanation: problem.explanation,
            },
            previousAttempt: previousAttempt
                ? getPublicAttempt(previousAttempt)
                : null,
        });
    }

    return redirectToReact(
        res,
        `/coding/problem/${encodeURIComponent(problem._id)}?solution=1`
    );
});

// Delete one saved coding question and its attempts.
module.exports.DeleteProblems = wrapAsync(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        if (wantsJson(req)) {
            throw new ExpressError(400, "Invalid question ID.");
        }

        req.flash("error", "Invalid question ID.");
        return redirectToReact(res, "/coding/history");
    }

    const problem = await CodingProblem.findOne({
        _id: req.params.id,
        user: req.user._id,
    });

    if (!problem) {
        if (wantsJson(req)) {
            throw new ExpressError(404, "Question not found.");
        }

        req.flash("error", "Question not found.");
        return redirectToReact(res, "/coding/history");
    }

    await CodingAttempt.deleteMany({
        problem: problem._id,
        user: req.user._id,
    });

    await CodingProblem.deleteOne({
        _id: problem._id,
        user: req.user._id,
    });

    if (wantsJson(req)) {
        return res.json({
            message: "Question and its saved attempts deleted.",
            deletedId: String(problem._id),
        });
    }

    req.flash("success", "Question and its saved attempts deleted.");
    return redirectToReact(res, "/coding/history");
});

// Delete one saved coding attempt.
module.exports.DeleteSavedAttempt = wrapAsync(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.attemptId)) {
        if (wantsJson(req)) {
            throw new ExpressError(400, "Invalid attempt ID.");
        }

        req.flash("error", "Invalid attempt ID.");
        return redirectToReact(res, "/coding/history");
    }

    const attempt = await CodingAttempt.findOneAndDelete({
        _id: req.params.attemptId,
        user: req.user._id,
    });

    if (!attempt) {
        if (wantsJson(req)) {
            throw new ExpressError(404, "Attempt not found.");
        }

        req.flash("error", "Attempt not found.");
        return redirectToReact(res, "/coding/history");
    }

    if (wantsJson(req)) {
        return res.json({
            message: "Saved attempt deleted.",
            deletedId: String(attempt._id),
        });
    }

    req.flash("success", "Saved attempt deleted.");
    return redirectToReact(res, "/coding/history");
});

// View an individual coding problem without revealing its solution.
module.exports.ViewIndividualProblem = wrapAsync(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        throw new ExpressError(400, "Invalid problem ID.");
    }

    const problem = await CodingProblem.findOne({
        _id: req.params.id,
        user: req.user._id,
    });

    if (!problem) {
        throw new ExpressError(404, "Coding problem not found.");
    }

    const previousAttempt = await CodingAttempt.findOne({
        user: req.user._id,
        problem: problem._id,
    }).sort({ createdAt: -1 });

    if (wantsJson(req)) {
        return res.json({
            problem: getPublicProblem(problem),
            previousAttempt: previousAttempt
                ? getPublicAttempt(previousAttempt)
                : null,
            batchProblems: (
                await getBatchProblems(req.user._id, problem.batchId)
            ).map(getPublicProblem),
            capabilities: {
                execution: isExecutionConfigured(),
                executionProvider: describeProvider(),
            },
            serverTime: new Date(),
        });
    }

    return redirectToReact(
        res,
        `/coding/problem/${encodeURIComponent(problem._id)}`
    );
});
