// Feedback without AI, used when Gemini isn't available. It is honest about what
// it is: it looks for key points and structure. It can't judge meaning, so every
// result says "basic check", and the learner can ask for AI feedback later.

const STOP = new Set("must should cant cannot dont doesnt isnt never any some between how what about a an and are as at be been by can do does for from has have in into is it its may no not of on one only or same so such than that the their them then there these they this to use used uses using was were when which while will with you your per each more most other over also very".split(" "));

function stem(word) {
    const cut = (text) => text.replace(/(ization|isation)$/, "ize").replace(/(ations?|ments?|ness|ingly|edly|ing|ers?|ies|ed|es|ly|s|e)$/, (end) => (text.length - end.length >= 3 ? "" : end));
    return cut(cut(word));
}
function stems(text) {
    return (String(text).toLowerCase().replace(/['’]/g, "").match(/[a-z0-9+#^()]+|={2,3}/g) || [])
        .map((word) => word.replace(/^\(|\)$/g, "")).filter((word) => word && !STOP.has(word)).map(stem);
}

function coveredPoints(answer, keyPoints) {
    const said = new Set(stems(answer));
    return keyPoints.map((point) => {
        const needed = [...new Set(stems(point))];
        const found = needed.filter((word) => said.has(word)).length;
        return { point, covered: needed.length > 0 && found >= Math.max(1, Math.ceil(needed.length * 0.6)) };
    });
}
const wordCount = (text) => (String(text).match(/[\p{L}\p{N}']+/gu) || []).length;
const listed = (items) => items.map((item) => `- ${item}`).join("\n");

function checkTechnicalAnswer({ userAnswer, keyPoints, expectedAnswer }) {
    const points = coveredPoints(userAnswer, keyPoints);
    const covered = points.filter((item) => item.covered).map((item) => item.point);
    const missing = points.filter((item) => !item.covered).map((item) => item.point);
    let score = Math.round((covered.length / points.length) * 9);
    if (covered.length && wordCount(userAnswer) >= 30) score += 1;

    const parts = [];
    if (covered.length) parts.push(`Points found in your answer:\n${listed(covered)}`);
    if (missing.length) parts.push(`Points we couldn't find:\n${listed(missing)}`);
    parts.push(missing.length ? "If you explained a missing point in different words, compare your answer with the model answer." : "You mentioned every key point. Compare the details with the model answer.");
    return { score: Math.min(10, score), feedback: parts.join("\n\n"), improvedAnswer: expectedAnswer };
}

const has = (pattern) => (text) => pattern.test(text);
const EXAMPLE = /\b(for example|for instance|when|during|last (year|month|week|semester)|in (one|my|our)|project|internship|event|once|while|semester|client|customer|teammate|asked me|a time)\b/i;
const RESULT = /\b(result|finally|learn(ed|t)?|improved|reduced|increased|finished|completed|achieved|won|selected|successfully|on time|passed|solved|fixed|worked (again|well)|went well|early|better|now)\b/i;
const REASON = /\b(because|so that|since|which is why|for example|so i|would|helps?|matters?)\b/i;

const COMMON_CHECKS = [
    ["Has enough detail (about 30 to 250 words)", 3, (text, words) => words >= 30 && words <= 250],
    ["Speaks about your own actions (I, my)", 2, (text) => (text.match(/\b(i|i[\u2019'](m|ve|d|ll)|me|my)\b/gi) || []).length >= 2],
    ["Is written in full sentences", 1, (text) => (text.match(/[.!?](\s|$)/g) || []).length >= 2],
];
const BEHAVIOURAL_CHECKS = [
    ["Gives a specific situation", 2, has(EXAMPLE)],
    ["Shows a result or what you learned", 2, has(RESULT)],
];
// "What are your salary expectations?" doesn't need a story, only a reason.
const GENERAL_CHECKS = [["Supports the answer with a reason or an example", 4, (text) => REASON.test(text) || EXAMPLE.test(text)]];

function checkHrAnswer({ answer, sampleAnswer, structure, keyPoints, behavioural = false }) {
    const words = wordCount(answer);
    const results = [...COMMON_CHECKS, ...(behavioural ? BEHAVIOURAL_CHECKS : GENERAL_CHECKS)].map(([label, points, test]) => ({ label, points, ok: test(answer, words) }));
    let score = results.reduce((sum, item) => sum + (item.ok ? item.points : 0), 0);
    // A line or two can't be a complete HR answer, whatever words it contains.
    if (words < 15 || new Set(stems(answer)).size < 8) score = Math.min(score, 2);

    const good = results.filter((item) => item.ok).map((item) => item.label);
    const improve = results.filter((item) => !item.ok).map((item) => item.label);
    const parts = [];
    if (good.length) parts.push(`What your answer has:\n${listed(good)}`);
    if (improve.length) parts.push(`What to add or improve:\n${listed(improve)}`);
    if (keyPoints?.length) parts.push(`Check yourself: does your answer cover these?\n${listed(keyPoints)}`);
    if (structure) parts.push(`How to structure it: ${structure}`);
    return { score, feedback: parts.join("\n\n"), improvedAnswer: sampleAnswer };
}

module.exports = { checkHrAnswer, checkTechnicalAnswer, coveredPoints };
