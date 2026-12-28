// The offline aptitude question bank. Maths and logic questions are built fresh
// each time with new numbers and a computed answer; verbal ones are written by hand.

const { randomInt } = require("node:crypto");
const { buildQuestion } = require("./quizChecks");
const quantitative = require("../data/questionBank/quantitative");
const logical = require("../data/questionBank/logical");
const verbal = require("../data/questionBank/verbal");

const TEMPLATES = [...quantitative, ...logical.list, ...verbal.list];
const LEVEL = { Easy: 0, Medium: 1, Hard: 2 };
const NAMES = {
    m: ["Arjun", "Imran", "Rohan", "Kabir", "Vikram", "Sameer", "Aditya", "Farhan", "Nikhil", "Rahul"],
    f: ["Asha", "Meera", "Sana", "Priya", "Kavya", "Zoya", "Divya", "Neha", "Fatima", "Ritu"],
};

// Random helpers for one question. Names never repeat inside a question.
function makeRandom(random = randomInt) {
    const used = new Set();
    const int = (low, high) => low + random(high - low + 1);
    const pick = (items) => items[random(items.length)];
    const shuffle = (items) => {
        const copy = [...items];
        for (let i = copy.length - 1; i > 0; i -= 1) {
            const j = random(i + 1);
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    };
    const name = (sex) => {
        const choice = pick((sex ? NAMES[sex] : [...NAMES.m, ...NAMES.f]).filter((item) => !used.has(item)));
        used.add(choice);
        return choice;
    };
    return { int, pick, shuffle, name, names: (count) => Array.from({ length: count }, () => name()) };
}

// "1 hours" -> "1 hour", and a proper multiplication sign in the working.
const tidy = (text) => text
    .replace(/(^|[^\d.,/])1 (hour|day|year|second|litre)s\b/g, "$11 $2")
    .replace(/([\d)!C]) x (?=[\d(])/g, "$1 \u00d7 ");

// Builds one checked question from a template, or null if it can't.
function build(template, random = randomInt) {
    for (let attempt = 0; attempt < 300; attempt += 1) {
        const draft = template.make(makeRandom(random));
        if (!draft || !draft.a) continue;
        const built = buildQuestion({
            question: draft.q,
            calculation: draft.calc,
            answer: draft.a,
            wrongOptions: draft.w,
            explanation: draft.e.map((step, i) => `Step ${i + 1}: ${step}`).join("\n"),
        }, random);
        // A template that has a sum must agree with it.
        if (built && (!draft.calc || built.sumChecked || /[/:]|degrees/.test(draft.a) || !/\d/.test(draft.a))) {
            return { ...built.question, options: built.question.options.map(tidy), explanation: tidy(built.question.explanation), difficulty: template.difficulty, source: "bank" };
        }
    }
    return null;
}

// Up to `count` different questions. The right level and style come first.
function pickAptitude({ topic, difficulty, questionType = "Mixed", count, exclude = [] }) {
    const { shuffle } = makeRandom();
    const seen = new Set(exclude);
    const questions = [];
    const inTopic = TEMPLATES.filter((item) => item.topic === topic);
    const distance = (item) => Math.abs(LEVEL[item.difficulty] - LEVEL[difficulty]);
    const keyOf = (item) => `${item.question}|${item.options[item.correctAnswer]}`;

    for (const avoidSeen of [true, false]) {
        for (const level of [0, 1, 2]) {
            const group = inTopic.filter((item) => distance(item) === level);
            const styled = group.filter((item) => questionType === "Mixed" || item.type === questionType);
            const rest = group.filter((item) => !styled.includes(item));
            for (const pool of [styled, rest]) {
                // Several rounds, so a set uses every template before repeating one.
                for (let round = 0; round < 40 && questions.length < count && pool.length; round += 1) {
                    for (const template of shuffle(pool)) {
                        if (questions.length >= count) break;
                        const item = build(template);
                        if (!item) continue;
                        const key = keyOf(item);
                        if (questions.some((other) => keyOf(other) === key) || (avoidSeen && (seen.has(key) || seen.has(item.question) && topic !== "Sentence Correction"))) continue;
                        questions.push(item);
                    }
                }
            }
        }
        if (questions.length >= count) break;
    }

    const notices = [];
    if (questions.length < count) notices.push(`The question bank has ${questions.length} questions on ${topic}, so this quiz has ${questions.length} instead of ${count}.`);
    const other = questions.filter((item) => item.difficulty !== difficulty).length;
    if (other) notices.push(`The bank doesn't have enough ${difficulty} questions on ${topic}, so ${other} ${other === 1 ? "is" : "are"} from another level. Each question shows its real level.`);
    return { questions, notices };
}

module.exports = { TEMPLATES, build, makeRandom, pickAptitude };
