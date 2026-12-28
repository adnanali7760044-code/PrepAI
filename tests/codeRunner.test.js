const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");

const runner = require("../utils/codeRunner.js");

// A fake Judge0 server. It "runs" a program by echoing stdin upper-cased, so
// the tests can check encoding, polling and status handling.
function startFakeJudge0({ failWith } = {}) {
    const submissions = new Map();
    let counter = 0;
    const calls = [];

    const server = http.createServer((req, res) => {
        let body = "";
        req.on("data", (chunk) => { body += chunk; });
        req.on("end", () => {
            calls.push({ method: req.method, url: req.url, headers: req.headers });
            const send = (status, data) => {
                res.writeHead(status, { "Content-Type": "application/json" });
                res.end(JSON.stringify(data));
            };
            if (failWith) return send(failWith, { message: "nope" });

            const url = new URL(req.url, "http://x");
            const execute = (sub) => {
                const source = Buffer.from(sub.source_code, "base64").toString();
                const stdin = Buffer.from(sub.stdin || "", "base64").toString();
                if (source.includes("syntax error")) {
                    return { status: { id: 6, description: "Compilation Error" }, compile_output: Buffer.from("error: expected ;").toString("base64") };
                }
                return {
                    status: { id: 3, description: "Accepted" },
                    stdout: Buffer.from(stdin.toUpperCase()).toString("base64"),
                    time: "0.01",
                    memory: 1024,
                    language_id: sub.language_id,
                };
            };

            if (req.method === "GET" && url.pathname === "/languages") {
                return send(200, [
                    { id: 71, name: "Python (3.8.1)" },
                    { id: 109, name: "Python (3.13.2)" },
                    { id: 50, name: "C (GCC 9.2.0)" },
                    { id: 103, name: "C (GCC 14.1.0)" },
                    { id: 54, name: "C++ (GCC 9.2.0)" },
                    { id: 62, name: "Java (OpenJDK 13.0.1)" },
                    { id: 91, name: "Java (JDK 17.0.6)" },
                    { id: 63, name: "JavaScript (Node.js 12.14.0)" },
                    { id: 102, name: "JavaScript (Node.js 22.08.0)" },
                    { id: 70, name: "Python (2.7.17)" },
                ]);
            }
            if (req.method === "POST" && url.pathname === "/submissions") {
                return send(201, execute(JSON.parse(body)));
            }
            if (req.method === "POST" && url.pathname === "/submissions/batch") {
                const { submissions: subs } = JSON.parse(body);
                return send(201, subs.map((sub) => {
                    const token = `t${++counter}`;
                    // First poll sees "processing", later polls see the result.
                    submissions.set(token, { result: execute(sub), polls: 0 });
                    return { token };
                }));
            }
            if (req.method === "GET" && url.pathname === "/submissions/batch") {
                const tokens = url.searchParams.get("tokens").split(",");
                return send(200, {
                    submissions: tokens.map((token) => {
                        const entry = submissions.get(token);
                        entry.polls += 1;
                        return entry.polls > 1 ? { token, ...entry.result } : { token, status: { id: 2 } };
                    }),
                });
            }
            return send(404, { error: "not found" });
        });
    });

    return new Promise((resolve) => {
        server.listen(0, "127.0.0.1", () => {
            resolve({ url: `http://127.0.0.1:${server.address().port}`, calls, close: () => server.close() });
        });
    });
}

function withEnv(env, fn) {
    return async () => {
        const saved = {};
        for (const key of Object.keys(env)) {
            saved[key] = process.env[key];
            if (env[key] === undefined) delete process.env[key];
            else process.env[key] = env[key];
        }
        runner.resetCache();
        try {
            await fn();
        } finally {
            for (const key of Object.keys(saved)) {
                if (saved[key] === undefined) delete process.env[key];
                else process.env[key] = saved[key];
            }
            runner.resetCache();
        }
    };
}

test("says plainly when no execution backend is configured", withEnv({ JUDGE0_URL: undefined }, async () => {
    assert.equal(runner.isExecutionConfigured(), false);
    await assert.rejects(
        runner.runCode({ language: "Python", source: "print(1)", stdin: "" }),
        { code: "EXECUTION_NOT_CONFIGURED" }
    );
}));

test("runs code with base64 encoding and picks the newest language version", async () => {
    const judge = await startFakeJudge0();
    try {
        await withEnv({ JUDGE0_URL: judge.url, JUDGE0_RAPIDAPI_KEY: undefined, JUDGE0_LANGUAGE_IDS: undefined }, async () => {
            const result = await runner.runCode({ language: "Python", source: "print(input().upper())", stdin: "hello prepai" });
            assert.equal(result.statusId, 3);
            assert.equal(result.status, "Accepted");
            assert.equal(result.stdout, "HELLO PREPAI");

            const post = judge.calls.find((call) => call.method === "POST");
            assert.match(post.url, /base64_encoded=true&wait=true/);
        })();
    } finally {
        judge.close();
    }
});

test("maps languages to the newest matching Judge0 IDs", () => {
    const ids = runner.pickLanguageIds([
        { id: 71, name: "Python (3.8.1)" },
        { id: 109, name: "Python (3.13.2)" },
        { id: 70, name: "Python (2.7.17)" },
        { id: 103, name: "C (GCC 14.1.0)" },
        { id: 105, name: "C++ (GCC 14.1.0)" },
        { id: 91, name: "Java (JDK 17.0.6)" },
        { id: 102, name: "JavaScript (Node.js 22.08.0)" },
    ]);
    assert.deepEqual(ids, { Python: 109, C: 103, "C++": 105, Java: 91, JavaScript: 102 });
});

test("runs a batch of tests and waits for results", async () => {
    const judge = await startFakeJudge0();
    try {
        await withEnv({ JUDGE0_URL: judge.url }, async () => {
            const results = await runner.runBatch({ language: "C++", source: "int main(){}", inputs: ["a", "bc", "d e"] });
            assert.deepEqual(results.map((r) => r.stdout), ["A", "BC", "D E"]);
            assert.ok(judge.calls.filter((c) => c.url.startsWith("/submissions/batch?tokens")).length >= 2, "polled until finished");
        })();
    } finally {
        judge.close();
    }
});

test("reports compilation errors", async () => {
    const judge = await startFakeJudge0();
    try {
        await withEnv({ JUDGE0_URL: judge.url }, async () => {
            const result = await runner.runCode({ language: "C", source: "syntax error", stdin: "" });
            assert.equal(result.statusId, 6);
            assert.equal(result.status, "Compilation error");
            assert.match(result.compileOutput, /expected ;/);
        })();
    } finally {
        judge.close();
    }
});

test("turns quota and key errors into clear messages", async () => {
    for (const [status, code] of [[429, "EXECUTION_LIMIT"], [403, "EXECUTION_AUTH"]]) {
        const judge = await startFakeJudge0({ failWith: status });
        try {
            await withEnv({ JUDGE0_URL: judge.url, JUDGE0_LANGUAGE_IDS: "{\"Python\":71}" }, async () => {
                await assert.rejects(runner.runCode({ language: "Python", source: "print(1)" }), { code });
            })();
        } finally {
            judge.close();
        }
    }
});

test("rejects unsupported languages and empty code before calling Judge0", async () => {
    await withEnv({ JUDGE0_URL: "http://127.0.0.1:9" }, async () => {
        await assert.rejects(runner.runCode({ language: "Rust", source: "fn main(){}" }), { code: "BAD_LANGUAGE" });
        await assert.rejects(runner.runCode({ language: "Python", source: "   " }), { code: "EMPTY_SOURCE" });
    })();
});

test("output comparison ignores trailing spaces and blank lines only", () => {
    assert.equal(runner.outputsMatch("1 2 3  \n4\n\n", "1 2 3\n4"), true);
    assert.equal(runner.outputsMatch("1 2 3\r\n", "1 2 3"), true);
    assert.equal(runner.outputsMatch("1  2 3", "1 2 3"), false);
    assert.equal(runner.outputsMatch("YES", "yes"), false);
});

test("still runs code on servers that switch the wait option off", async () => {
    const calls = [];
    const server = http.createServer((req, res) => {
        calls.push(`${req.method} ${req.url}`);
        const send = (status, body) => {
            res.writeHead(status, { "Content-Type": "application/json" });
            res.end(JSON.stringify(body));
        };
        if (req.url.startsWith("/languages")) return send(404, { error: "not found" });
        if (req.method === "POST" && req.url.includes("wait=true")) return send(400, { error: "wait not allowed" });
        if (req.method === "POST") return send(201, { token: "abc" });
        return send(200, { status: { id: 3 }, stdout: Buffer.from("42\n").toString("base64") });
    });
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    try {
        await withEnv({ JUDGE0_URL: `http://127.0.0.1:${server.address().port}`, JUDGE0_LANGUAGE_IDS: undefined }, async () => {
            const result = await runner.runCode({ language: "Python", source: "print(42)" });
            assert.equal(result.stdout, "42\n");
            assert.ok(calls.some((call) => call.startsWith("GET /submissions/abc")));
        })();
    } finally {
        server.close();
    }
});
