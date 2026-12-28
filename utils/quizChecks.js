// Checks AI-written aptitude questions before a learner sees them.
//
// The AI sends the correct answer, three wrong options and the sum it used.
// The server does that sum itself, builds the four options and works out which
// one is correct, so the right answer is always one of the choices.

const { randomInt } = require("node:crypto");

// ------------------------------------------------------------- calculator
// Understands numbers, + - * / ^ ! ( ) and sqrt(). Never uses eval().
// Returns a number, or null if the text isn't a plain sum.
function calculate(text) {
    const source = String(text ?? "")
        .replace(/(\d),(?=\d{2,3}\b)/g, "$1")
        .replace(/[×x](?=\s*[\d(])/g, "*")
        .replace(/÷/g, "/")
        .replace(/[−–]/g, "-")
        .replace(/\s+/g, "");
    if (!source || source.length > 400) return null;

    const tokens = source.match(/sqrt|\d+\.?\d*|\.\d+|[-+*/^!()]/g);
    if (!tokens || tokens.join("") !== source) return null;

    let at = 0;
    const fail = () => {
        throw new Error("not a plain sum");
    };

    function factorial(n) {
        if (!Number.isInteger(n) || n < 0 || n > 20) fail();
        let result = 1;
        for (let i = 2; i <= n; i += 1) result *= i;
        return result;
    }
    function primary() {
        const token = tokens[at];
        at += 1;
        if (token === "(") {
            const value = sum();
            if (tokens[at] !== ")") fail();
            at += 1;
            return value;
        }
        if (token === "sqrt") {
            if (tokens[at] !== "(") fail();
            return Math.sqrt(primary());
        }
        if (token === undefined || !/^[\d.]/.test(token)) fail();
        return Number(token);
    }
    function postfix() {
        let value = primary();
        while (tokens[at] === "!") {
            at += 1;
            value = factorial(value);
        }
        return value;
    }
    function power() {
        const base = postfix();
        if (tokens[at] !== "^") return base;
        at += 1;
        return base ** signed();
    }
    function signed() {
        if (tokens[at] === "-") {
            at += 1;
            return -signed();
        }
        if (tokens[at] === "+") {
            at += 1;
            return signed();
        }
        return power();
    }
    function product() {
        let value = signed();
        while (tokens[at] === "*" || tokens[at] === "/") {
            const operator = tokens[at];
            at += 1;
            const right = signed();
            value = operator === "*" ? value * right : value / right;
        }
        return value;
    }
    function sum() {
        let value = product();
        while (tokens[at] === "+" || tokens[at] === "-") {
            const operator = tokens[at];
            at += 1;
            const right = product();
            value = operator === "+" ? value + right : value - right;
        }
        return value;
    }

    try {
        const value = sum();
        return at === tokens.length && Number.isFinite(value) ? value : null;
    } catch {
        return null;
    }
}

// ------------------------------------------------------- reading an answer
// "41%", "Rs. 1,200", "3/8" and "3 3/7 days" are one number. "2 hours 30
// minutes" or "5:3" are not, so they return null and need the second check.
function readNumber(text) {
    const clean = String(text ?? "").replace(/(\d),(?=\d{2,3}\b)/g, "$1").replace(/[−–]/g, "-");
    const numbers = clean.match(/\d+(?:\.\d+)?|\.\d+/g) || [];
    if (/\d\s*:\s*\d/.test(clean)) return null;

    const negative = /(^|[^\d\w)])-\s*(?:rs\.?|₹|\$)?\s*[\d.]/i.test(clean) ? -1 : 1;
    const mixed = clean.match(/(\d+)\s+(\d+)\s*\/\s*(\d+)/);
    if (mixed && numbers.length === 3 && Number(mixed[3])) {
        return { value: negative * (Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3])), decimals: null };
    }
    const fraction = clean.match(/(\d+)\s*\/\s*(\d+)/);
    if (fraction && numbers.length === 2 && Number(fraction[2])) {
        return { value: (negative * Number(fraction[1])) / Number(fraction[2]), decimals: null };
    }
    if (numbers.length !== 1) return null;
    return { value: negative * Number(numbers[0]), decimals: (numbers[0].split(".")[1] || "").length };
}

// true = the sum gives this answer, false = it doesn't, null = can't tell.
function answerMatchesSum(calculation, answer, question = "") {
    const result = calculate(calculation);
    const written = readNumber(answer);
    if (result === null || !written) return null;

    const rounded = /approx|nearest|about|round|roughly|closest/i.test(`${question} ${answer}`);
    let allowed = 0.001;
    if (written.decimals > 0) allowed = 0.5 * 10 ** -written.decimals + 1e-9;
    else if (written.decimals === 0 && rounded) allowed = 0.5 + 1e-9;

    const candidates = /%|percent/i.test(answer) ? [result, result * 100] : [result];
    return candidates.some((value) => Math.abs(value - written.value) <= allowed);
}

// ------------------------------------------------------ building a question
const isText = (value) => typeof value === "string" && value.trim().length > 0;

function sameOption(a, b) {
    const plain = (text) => text.toLowerCase().replace(/[\s,.]+/g, " ").trim();
    if (plain(a) === plain(b)) return true;
    const left = readNumber(a);
    const right = readNumber(b);
    const words = (text) => text.toLowerCase().replace(/[\d\s.,/-]+/g, "");
    return Boolean(left && right && words(a) === words(b) && Math.abs(left.value - right.value) < 1e-9);
}

// Turns the AI's draft into a question with four options, or null if it's bad.
// `sumChecked` is true when the server's own calculation gave the same answer.
function buildQuestion(draft, pickPosition = randomInt) {
    if (!draft || ![draft.question, draft.answer, draft.explanation].every(isText)) return null;
    if (!Array.isArray(draft.wrongOptions) || !draft.wrongOptions.every(isText)) return null;

    const answer = draft.answer.trim();
    const wrong = [];
    for (const option of draft.wrongOptions.map((item) => item.trim())) {
        if (![answer, ...wrong].some((other) => sameOption(option, other))) wrong.push(option);
    }
    if (wrong.length < 3) return null;

    const all = [answer, ...wrong];
    if (all.some((option) => /\b(none|all|both|neither) of (the|these|above)\b/i.test(option))) return null;
    // The options get mixed, so "option B" would point to the wrong one.
    if (/\boption\s*\(?[a-d1-4]\b/i.test(draft.explanation)) return null;
    // The AI noticed its own mistake halfway through.
    if (/\b(wait\s*[,.!…]|oops|let me re|let's (re|check the options|adjust)|re-?calculat|re-?check|(adjust|fix)(ing)? (the )?(question|options))/i.test(`${draft.question} ${draft.explanation}`)) return null;

    // The explanation has to arrive at the same number as the answer.
    const digits = (text) => text.replace(/(\d),(?=\d{2,3}\b)/g, "$1").match(/\d+(?:\.\d+)?/g) || [];
    if (readNumber(answer) && !digits(answer).every((number) => digits(draft.explanation).includes(number))) return null;

    const matches = answerMatchesSum(draft.calculation, answer, draft.question);
    if (matches === false) return null;

    const options = wrong.slice(0, 3);
    const correctAnswer = pickPosition(4);
    options.splice(correctAnswer, 0, answer);

    return {
        sumChecked: matches === true,
        question: {
            question: draft.question.trim(),
            options,
            correctAnswer,
            explanation: draft.explanation.trim(),
        },
    };
}

module.exports = { calculate, readNumber, answerMatchesSum, sameOption, buildQuestion };
