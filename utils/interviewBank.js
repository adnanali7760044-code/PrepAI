// Offline technical and HR questions, used when the AI can't write them.

const { makeRandom } = require("./aptitudeBank");
const HR = require("../data/questionBank/hr");
const SUBJECTS = {
    ...require("../data/questionBank/technical/core"),
    ...require("../data/questionBank/technical/languages"),
    ...require("../data/questionBank/technical/general"),
};
// "General Technical" is a mix of the core subjects.
const MIX = ["Programming Fundamentals", "Data Structures and Algorithms", "OOP", "DBMS", "Operating Systems", "Computer Networks", "Software Engineering"];
const LEVEL = { Easy: 0, Medium: 1, Hard: 2 };
const FORMATS = ["written", "mcq", "mixed"];

function toWritten(subject, [difficulty, question, expectedAnswer, keyPoints, explanation, example, followUps]) {
    return { type: "written", topic: subject, difficulty, question, expectedAnswer, keyPoints, explanation, example, followUps, source: "bank" };
}

function toMcq(subject, [difficulty, question, answer, wrong, explanation], random) {
    const options = random.shuffle([answer, ...wrong]);
    return { type: "mcq", topic: subject, difficulty, question, options, correctAnswer: options.indexOf(answer), explanation, source: "bank" };
}

function pool(subject, kind) {
    const names = subject === "General Technical" ? MIX : [subject];
    return names.flatMap((name) => (SUBJECTS[name]?.[kind] || []).map((row) => ({ name, row })));
}

// Nearest level first; questions the learner had recently come last.
function choose(rows, { difficulty, count, exclude, random }) {
    const seen = new Set(exclude);
    return random.shuffle(rows)
        .map((item) => ({ ...item, rank: Math.abs(LEVEL[item.row[0]] - LEVEL[difficulty]) + (seen.has(item.row[1]) ? 10 : 0) }))
        .sort((a, b) => a.rank - b.rank)
        .slice(0, count);
}

// How many of each kind a set should have.
function splitFormat(format, count) {
    if (format === "mcq") return { mcq: count, written: 0 };
    if (format === "mixed") return { mcq: Math.ceil(count / 2), written: Math.floor(count / 2) };
    return { mcq: 0, written: count };
}

function pickTechnical({ subject, difficulty, format = "written", count, exclude = [] }) {
    const random = makeRandom();
    const want = splitFormat(format, count);
    const pick = (kind) => choose(pool(subject, kind), { difficulty, count: want[kind], exclude, random });
    const questions = [
        ...pick("mcq").map(({ name, row }) => toMcq(name, row, random)),
        ...pick("written").map(({ name, row }) => toWritten(name, row)),
    ];

    const notices = [];
    const other = questions.filter((item) => item.difficulty !== difficulty).length;
    if (questions.length < count) notices.push(`The question bank has ${questions.length} suitable ${subject} questions, so this set has ${questions.length} instead of ${count}.`);
    if (other) notices.push(`The bank doesn't have enough ${difficulty} ${subject} questions, so ${other} ${other === 1 ? "is" : "are"} from another level. Each question shows its real level.`);
    return { questions, notices };
}

function pickHr({ category, experienceLevel, count, exclude = [] }) {
    const { shuffle } = makeRandom();
    const seen = new Set(exclude);
    const rank = (item) => (item.category === category ? 0 : item.category === "General HR" ? 2 : 4) + (seen.has(item.question) ? 1 : 0);
    const chosen = shuffle(HR).sort((a, b) => rank(a) - rank(b)).slice(0, count);
    const other = chosen.filter((item) => item.category !== category).length;
    return {
        questions: chosen.map((item) => ({
            question: item.question,
            purpose: item.purpose,
            category: item.category,
            keyPoints: item.keyPoints,
            structure: item.structure,
            sampleAnswer: typeof item.sampleAnswer === "string" ? item.sampleAnswer : item.sampleAnswer[experienceLevel] || item.sampleAnswer.Fresher,
            starExample: item.starExample || null,
            source: "bank",
        })),
        notices: other ? [`The bank has ${count - other} questions for ${category}, so ${other} ${other === 1 ? "is" : "are"} from another HR category.`] : [],
    };
}

module.exports = { FORMATS, HR, SUBJECTS, pickHr, pickTechnical, splitFormat };
