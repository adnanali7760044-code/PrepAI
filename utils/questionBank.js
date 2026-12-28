const BANK = require("../data/codingQuestionBank.js");

const LEVEL = { Easy: 0, Medium: 1, Hard: 2 };

function shuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

// Converts a bank entry into the same shape as an AI-generated problem.
function toProblem(entry) {
    const [first, ...more] = entry.samples;
    return {
        title: entry.title,
        difficulty: entry.difficulty,
        category: entry.category,
        description: entry.description,
        inputFormat: entry.inputFormat,
        outputFormat: entry.outputFormat,
        constraints: entry.constraints,
        sampleInput: first.input,
        sampleOutput: first.output,
        sampleExplanation: first.explanation,
        extraExamples: more,
        testCases: entry.testCases.map((test) => ({ ...test })),
        solution: entry.solution,
        solutionLanguage: entry.solutionLanguage,
        approach: entry.approach,
        source: "bank",
        verified: true,
    };
}

// Picks up to `count` different problems for a topic. Exact difficulty and
// category matches come first; problems the learner saw recently come last.
function pickFromBank({ topic, difficulty, category, count, excludeTitles = [] }) {
    const exclude = new Set(excludeTitles.map((title) => String(title).toLowerCase()));
    const inTopic = BANK.filter((entry) => entry.topic === topic);

    const scored = shuffle(inTopic).map((entry) => ({
        entry,
        score:
            Math.abs((LEVEL[entry.difficulty] ?? 1) - (LEVEL[difficulty] ?? 1)) * 10 +
            (entry.category === category ? 0 : 1) +
            (exclude.has(entry.title.toLowerCase()) ? 100 : 0),
    }));
    scored.sort((a, b) => a.score - b.score);

    const chosen = scored.slice(0, count).map((item) => item.entry);
    const exactMatches = chosen.filter((entry) => entry.difficulty === difficulty).length;

    const notices = [];
    if (chosen.length < count) {
        notices.push(
            `The offline question bank has ${inTopic.length} ${topic} problem${inTopic.length === 1 ? "" : "s"}, so this set has ${chosen.length} instead of ${count}.`
        );
    }
    if (exactMatches < chosen.length) {
        notices.push(
            `Only ${exactMatches} ${difficulty} ${topic} problem${exactMatches === 1 ? " is" : "s are"} in the offline bank, so the rest are the closest difficulty (each problem shows its real level).`
        );
    }

    return { problems: chosen.map(toProblem), notices };
}

function bankStats() {
    return { problems: BANK.length, topics: [...new Set(BANK.map((entry) => entry.topic))] };
}

module.exports = { bankStats, pickFromBank };
