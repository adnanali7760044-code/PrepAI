// Runs user code in a sandbox using Judge0 (https://judge0.com).
//
// PrepAI never executes submitted code on its own server. Code is sent to a
// Judge0 instance, which compiles and runs it in an isolated sandbox with CPU,
// memory and time limits.
//
// Configure ONE of these in .env:
//
//   # OnlineCompiler.io (free plan, accepts Judge0 requests)
//   JUDGE0_URL=https://api.onlinecompiler.io/api/judge0
//   JUDGE0_AUTH_TOKEN=your-onlinecompiler-key
//
//   # Judge0 on RapidAPI (check the price before you subscribe)
//   JUDGE0_URL=https://judge0-ce.p.rapidapi.com
//   JUDGE0_RAPIDAPI_KEY=your-rapidapi-key
//
//   # Your own Judge0 server (unlimited)
//   JUDGE0_URL=http://localhost:2358
//   JUDGE0_AUTH_TOKEN=optional-token
//
//   # Judge0's public community server (no key, throttled, no guarantees)
//   JUDGE0_URL=https://ce.judge0.com
//
// Without JUDGE0_URL, PrepAI says that code execution is unavailable.

const SUPPORTED_LANGUAGES = ["Python", "C", "C++", "Java", "JavaScript"];

// IDs present on every Judge0 CE version, used if /languages can't be read.
const FALLBACK_LANGUAGE_IDS = {
    Python: 71,
    C: 50,
    "C++": 54,
    Java: 62,
    JavaScript: 63,
};

const LANGUAGE_PATTERNS = {
    Python: /^Python \(3\./,
    C: /^C \(GCC /,
    "C++": /^C\+\+ \(GCC /,
    Java: /^Java \((OpenJDK|JDK) /,
    JavaScript: /^JavaScript \(Node\.js /,
};

const STATUS_LABELS = {
    1: "In queue",
    2: "Running",
    3: "Accepted",
    4: "Wrong answer",
    5: "Time limit exceeded",
    6: "Compilation error",
    7: "Runtime error (SIGSEGV)",
    8: "Runtime error (SIGXFSZ)",
    9: "Runtime error (SIGFPE)",
    10: "Runtime error (SIGABRT)",
    11: "Runtime error (NZEC)",
    12: "Runtime error",
    13: "Internal error",
    14: "Exec format error",
};

const MAX_SOURCE_LENGTH = 50000;
const MAX_STDIN_LENGTH = 100000;

let languageIdCache = null;
let languageIdPromise = null;

class ExecutionError extends Error {
    constructor(code, message, status = 503) {
        super(message);
        this.name = "ExecutionError";
        this.code = code;
        this.statusCode = status;
    }
}

function getConfig() {
    const url = (process.env.JUDGE0_URL || "").trim().replace(/\/+$/, "");
    return {
        url,
        rapidApiKey: (process.env.JUDGE0_RAPIDAPI_KEY || "").trim(),
        authToken: (process.env.JUDGE0_AUTH_TOKEN || "").trim(),
    };
}

function isExecutionConfigured() {
    return Boolean(getConfig().url);
}

function describeProvider() {
    const { url, rapidApiKey } = getConfig();
    if (!url) return null;
    try {
        const host = new URL(url).host;
        if (rapidApiKey || host.endsWith("rapidapi.com")) return "Judge0 (RapidAPI)";
        if (host.endsWith("onlinecompiler.io")) return "OnlineCompiler.io";
        if (host === "ce.judge0.com") return "Judge0 public server";
        return "Judge0 (self-hosted)";
    } catch {
        return "Judge0";
    }
}

function getHeaders() {
    const { url, rapidApiKey, authToken } = getConfig();
    const headers = { "Content-Type": "application/json", Accept: "application/json" };
    if (rapidApiKey) {
        headers["X-RapidAPI-Key"] = rapidApiKey;
        headers["X-RapidAPI-Host"] = new URL(url).host;
    }
    if (authToken) headers["X-Auth-Token"] = authToken;
    return headers;
}

const encode = (value) => Buffer.from(value ?? "", "utf8").toString("base64");
const decode = (value) => (value ? Buffer.from(value, "base64").toString("utf8") : "");

async function judgeFetch(path, options = {}) {
    const { url } = getConfig();
    if (!url) {
        throw new ExecutionError(
            "EXECUTION_NOT_CONFIGURED",
            "Code execution isn't set up on this server yet. Ask your admin to add a Judge0 URL to the backend .env file."
        );
    }

    let response;
    try {
        response = await fetch(`${url}${path}`, {
            ...options,
            headers: getHeaders(),
            signal: AbortSignal.timeout(options.timeoutMs || 25000),
        });
    } catch (error) {
        const timedOut = error?.name === "TimeoutError";
        throw new ExecutionError(
            "EXECUTION_UNREACHABLE",
            timedOut
                ? "The code execution service took too long to respond. Please try again."
                : "Couldn't reach the code execution service. Check the server's internet connection and try again."
        );
    }

    if (response.status === 429) {
        throw new ExecutionError(
            "EXECUTION_LIMIT",
            "The code execution service's limit has been reached for now. Wait a minute and try again.",
            429
        );
    }
    if (response.status === 401 || response.status === 403) {
        throw new ExecutionError(
            "EXECUTION_AUTH",
            "The code execution service rejected PrepAI's key. Check JUDGE0_RAPIDAPI_KEY / JUDGE0_AUTH_TOKEN in .env."
        );
    }

    let data = null;
    try {
        data = await response.json();
    } catch {
        data = null;
    }

    if (!response.ok) {
        const detail = data && (data.error || data.message);
        throw new ExecutionError(
            "EXECUTION_FAILED",
            `The code execution service returned an error${detail ? `: ${detail}` : "."}`,
            502
        );
    }

    return data;
}

function parseVersion(name) {
    const match = name.match(/\(([^)]*)\)/);
    const numbers = (match ? match[1] : "").match(/\d+(\.\d+)*/);
    return numbers ? numbers[0].split(".").map(Number) : [0];
}

function compareVersions(a, b) {
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
        const diff = (a[i] || 0) - (b[i] || 0);
        if (diff) return diff;
    }
    return 0;
}

// Picks the newest version of each language this Judge0 server offers.
function pickLanguageIds(languages) {
    const ids = { ...FALLBACK_LANGUAGE_IDS };
    for (const language of SUPPORTED_LANGUAGES) {
        const candidates = (languages || []).filter(
            (item) => item && typeof item.name === "string" && LANGUAGE_PATTERNS[language].test(item.name)
        );
        if (!candidates.length) continue;
        candidates.sort((a, b) => compareVersions(parseVersion(b.name), parseVersion(a.name)));
        ids[language] = candidates[0].id;
    }
    return ids;
}

async function getLanguageIds() {
    if (process.env.JUDGE0_LANGUAGE_IDS) {
        try {
            return { ...FALLBACK_LANGUAGE_IDS, ...JSON.parse(process.env.JUDGE0_LANGUAGE_IDS) };
        } catch {
            // Ignore a malformed override and detect instead.
        }
    }

    if (languageIdCache) return languageIdCache;
    if (!languageIdPromise) {
        languageIdPromise = judgeFetch("/languages", { method: "GET", timeoutMs: 10000 })
            .then((languages) => {
                languageIdCache = pickLanguageIds(languages);
                return languageIdCache;
            })
            .catch((error) => {
                languageIdPromise = null;
                if (error.code === "EXECUTION_NOT_CONFIGURED") throw error;
                return { ...FALLBACK_LANGUAGE_IDS };
            });
    }
    return languageIdPromise;
}

function resetCache() {
    languageIdCache = null;
    languageIdPromise = null;
}

function validateRequest({ language, source, stdin }) {
    if (!SUPPORTED_LANGUAGES.includes(language)) {
        throw new ExecutionError("BAD_LANGUAGE", "Choose Python, C, C++, Java or JavaScript.", 400);
    }
    if (typeof source !== "string" || !source.trim()) {
        throw new ExecutionError("EMPTY_SOURCE", "Write some code before running it.", 400);
    }
    if (source.length > MAX_SOURCE_LENGTH) {
        throw new ExecutionError("SOURCE_TOO_LONG", "Code is limited to 50,000 characters.", 400);
    }
    if (stdin != null && (typeof stdin !== "string" || stdin.length > MAX_STDIN_LENGTH)) {
        throw new ExecutionError("STDIN_TOO_LONG", "Input is limited to 100,000 characters.", 400);
    }
}

function buildSubmission(languageId, source, stdin) {
    return {
        language_id: languageId,
        source_code: encode(source),
        stdin: encode(stdin || ""),
        cpu_time_limit: 3,
        wall_time_limit: 6,
        memory_limit: 256000,
    };
}

function normalizeResult(raw) {
    const statusId = raw?.status?.id ?? 13;
    return {
        statusId,
        status: STATUS_LABELS[statusId] || raw?.status?.description || "Unknown",
        stdout: decode(raw?.stdout),
        stderr: decode(raw?.stderr),
        compileOutput: decode(raw?.compile_output),
        message: decode(raw?.message),
        time: raw?.time != null ? Number(raw.time) : null,
        memory: raw?.memory != null ? Number(raw.memory) : null,
    };
}

const RESULT_FIELDS = "token,stdout,stderr,compile_output,message,status,time,memory";
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function pollOne(token) {
    for (let attempt = 0; attempt < 20; attempt++) {
        const data = await judgeFetch(
            `/submissions/${encodeURIComponent(token)}?base64_encoded=true&fields=${RESULT_FIELDS}`,
            { method: "GET" }
        );
        if (data?.status?.id > 2) return data;
        await sleep(1000);
    }
    throw new ExecutionError("EXECUTION_TIMEOUT", "Your code is still waiting to run. Please try again in a moment.", 504);
}

// Runs code once with the given input.
async function runCode({ language, source, stdin = "" }) {
    validateRequest({ language, source, stdin });
    const ids = await getLanguageIds();

    const body = JSON.stringify(buildSubmission(ids[language], source, stdin));
    let data;
    try {
        data = await judgeFetch(
            `/submissions?base64_encoded=true&wait=true&fields=${RESULT_FIELDS}`,
            { method: "POST", body }
        );
    } catch (error) {
        // Some servers switch "wait" off. Then submit normally and poll below.
        if (!/wait/i.test(error.message) || error.code !== "EXECUTION_FAILED") throw error;
        data = await judgeFetch("/submissions?base64_encoded=true", { method: "POST", body });
    }

    // Some servers return just a token instead of waiting.
    const finished = data?.status?.id > 2 ? data : await pollOne(data?.token);
    return normalizeResult(finished);
}

// Runs the same code against several inputs in one batch (fewer API calls).
async function runBatch({ language, source, inputs }) {
    validateRequest({ language, source, stdin: "" });
    if (!Array.isArray(inputs) || !inputs.length || inputs.length > 20) {
        throw new ExecutionError("BAD_TESTS", "Between 1 and 20 test inputs are needed.", 400);
    }
    const ids = await getLanguageIds();

    const created = await judgeFetch("/submissions/batch?base64_encoded=true", {
        method: "POST",
        body: JSON.stringify({
            submissions: inputs.map((stdin) => buildSubmission(ids[language], source, stdin)),
        }),
    });

    const tokens = (Array.isArray(created) ? created : []).map((item) => item?.token);
    if (tokens.length !== inputs.length || tokens.some((token) => !token)) {
        throw new ExecutionError("EXECUTION_FAILED", "The code execution service didn't accept the test run.", 502);
    }

    for (let attempt = 0; attempt < 30; attempt++) {
        await sleep(attempt === 0 ? 600 : 1000);
        const data = await judgeFetch(
            `/submissions/batch?tokens=${tokens.join(",")}&base64_encoded=true&fields=${RESULT_FIELDS}`,
            { method: "GET" }
        );
        const results = data?.submissions || [];
        if (results.length === tokens.length && results.every((item) => item?.status?.id > 2)) {
            return results.map(normalizeResult);
        }
    }

    throw new ExecutionError("EXECUTION_TIMEOUT", "Your tests are still waiting to run. Please try again in a moment.", 504);
}

// Output comparison used for judging: ignores trailing spaces on each line and
// trailing blank lines, the way most online judges do.
function normalizeOutput(value) {
    return String(value ?? "")
        .replace(/\r\n?/g, "\n")
        .split("\n")
        .map((line) => line.replace(/[ \t]+$/, ""))
        .join("\n")
        .replace(/\n+$/, "");
}

function outputsMatch(actual, expected) {
    return normalizeOutput(actual) === normalizeOutput(expected);
}

module.exports = {
    ExecutionError,
    FALLBACK_LANGUAGE_IDS,
    STATUS_LABELS,
    SUPPORTED_LANGUAGES,
    describeProvider,
    isExecutionConfigured,
    normalizeOutput,
    outputsMatch,
    pickLanguageIds,
    resetCache,
    runBatch,
    runCode,
};
