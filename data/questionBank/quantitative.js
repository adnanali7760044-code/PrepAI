// Quantitative aptitude questions. Each template picks its own numbers and
// works the answer out in code, so the answer key is never typed by hand.
// `calc` is the same sum written a second way; utils/quizChecks.js does it
// again and refuses the question if the two results differ.

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const lcm = (a, b) => (a * b) / gcd(a, b);
const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
const nCr = (n, r) => fact(n) / (fact(r) * fact(n - r));
const neat = (n, places = 2) => Math.abs(n * 10 ** places - Math.round(n * 10 ** places)) < 1e-9;
const show = (n) => Number(n.toFixed(2)).toLocaleString("en-IN");
const frac = (a, b) => (b / gcd(a, b) === 1 ? String(a / gcd(a, b)) : `${a / gcd(a, b)}/${b / gcd(a, b)}`);

// Builds the answer and wrong options around a number. `slips` are the results
// of common mistakes; nearby values fill the remaining places.
function num(r, value, { pre = "", post = "", slips = [], step } = {}) {
    if (!neat(value) || value <= 0) return null;
    const gap = step || Math.max(1, Math.round(value / 10));
    const near = r.shuffle([value - 2 * gap, value - gap, value + gap, value + 2 * gap, value + 3 * gap]);
    const wrong = [];
    for (const item of [...r.shuffle(slips.filter((slip) => slip > 0 && neat(slip))).slice(0, 2), ...near]) {
        if (item > 0 && Math.abs(item - value) > 1e-6 && !wrong.some((other) => Math.abs(other - item) < 1e-6)) wrong.push(item);
    }
    const text = (n) => `${pre}${show(n)}${post}`;
    return { a: text(value), w: wrong.slice(0, 3).map(text) };
}
const rs = { pre: "Rs. " };
const pc = { post: "%" };

// Fractions: wrong options are other simple fractions.
function fraction(r, top, bottom, slips = []) {
    const value = top / bottom;
    const options = [];
    for (const [a, b] of [...slips, [top + 1, bottom], [top - 1, bottom], [bottom - top, bottom], [top + 2, bottom], [top, bottom + 1]]) {
        if (a > 0 && a < b && Math.abs(a / b - value) > 1e-9 && !options.some((o) => Math.abs(o[0] / o[1] - a / b) < 1e-9)) options.push([a, b]);
    }
    return { a: frac(top, bottom), w: options.slice(0, 3).map(([a, b]) => frac(a, b)) };
}
function ratio(r, a, b, slips = []) {
    const text = (x, y) => `${x / gcd(x, y)}:${y / gcd(x, y)}`;
    const answer = text(a, b);
    const wrong = [...new Set([...slips, [b, a], [a + 1, b], [a, b + 1], [a + b, b]].map(([x, y]) => text(x, y)))].filter((item) => item !== answer);
    return { a: answer, w: wrong.slice(0, 3) };
}

const list = [];
const add = (topic, difficulty, type, make) => list.push({ topic, difficulty, type, make });
const E = "Easy";
const M = "Medium";
const H = "Hard";
const CON = "Conceptual";
const WORD = "Word problems";
const CUT = "Shortcut-based";
const DATA = "Data interpretation";

// ------------------------------------------------------------ Percentages
let T = "Percentages";
add(T, E, CON, (r) => {
    const p = r.pick([5, 10, 12, 15, 20, 25, 35, 40, 60, 75]);
    const n = r.int(2, 30) * 20;
    return { q: `What is ${p}% of ${n}?`, calc: `${n}*${p}/100`, ...num(r, (n * p) / 100, { slips: [(n * p) / 10, n - (n * p) / 100] }),
        e: [`${p}% means ${p} out of every 100, or ${p}/100.`, `${n} x ${p}/100 = ${show((n * p) / 100)}.`] };
});
add(T, E, WORD, (r) => {
    const t = r.pick([50, 80, 120, 150, 200, 250, 400]);
    const p = r.int(8, 19) * 5;
    const m = (t * p) / 100;
    return Number.isInteger(m) && { q: `A student scored ${m} marks out of ${t}. What percentage did the student score?`, calc: `${m}/${t}*100`, ...num(r, p, { ...pc, slips: [100 - p], step: 5 }),
        e: ["Percentage = (marks scored / total marks) x 100.", `(${m} / ${t}) x 100 = ${p}%.`] };
});
add(T, E, CON, (r) => {
    const [a, b] = r.pick([[3, 8], [5, 8], [7, 8], [3, 20], [7, 20], [9, 25], [4, 25], [3, 5], [1, 8], [11, 20]]);
    return { q: `Write the fraction ${a}/${b} as a percentage.`, calc: `${a}/${b}*100`, ...num(r, (a / b) * 100, { ...pc, slips: [100 - (a / b) * 100, (b / a) * 10], step: 5 }),
        e: ["Multiply the fraction by 100 to get a percentage.", `${a}/${b} x 100 = ${show((a / b) * 100)}%.`] };
});
add(T, M, WORD, (r) => {
    const p = r.int(4, 40) * 100;
    const [x, y] = r.pick([[10, 10], [20, 10], [20, 25], [25, 20], [10, 20], [30, 10], [50, 20]]);
    const v = (p * (100 + x) * (100 - y)) / 10000;
    return { q: `The price of a jacket is Rs. ${show(p)}. It is increased by ${x}% and then reduced by ${y}%. What is the final price?`, calc: `${p}*(100+${x})/100*(100-${y})/100`, ...num(r, v, { ...rs, slips: [(p * (100 + x - y)) / 100, (p * (100 + x)) / 100] }),
        e: [`After the ${x}% increase: ${show(p)} x ${(100 + x) / 100} = Rs. ${show((p * (100 + x)) / 100)}.`, `The ${y}% cut applies to the new price: ${show((p * (100 + x)) / 100)} x ${(100 - y) / 100} = Rs. ${show(v)}.`, "The two percentages can't simply be added, because they apply to different amounts."] };
});
add(T, M, DATA, (r) => {
    const n = [r.int(1, 5) * 100, r.int(1, 5) * 100, r.int(1, 5) * 100];
    const p = [r.int(2, 8) * 10, r.int(2, 8) * 10, r.int(2, 8) * 10];
    const total = n[0] + n[1] + n[2];
    const women = (n[0] * p[0] + n[1] * p[1] + n[2] * p[2]) / 100;
    const v = (women / total) * 100;
    return neat(v, 1) && new Set(p).size === 3 && { q: `A company has three departments. Sales: ${n[0]} employees, ${p[0]}% women. Marketing: ${n[1]} employees, ${p[1]}% women. IT: ${n[2]} employees, ${p[2]}% women. What percentage of all employees are women?`,
        calc: `(${n[0]}*${p[0]}+${n[1]}*${p[1]}+${n[2]}*${p[2]})/(${n[0]}+${n[1]}+${n[2]})`, ...num(r, v, { ...pc, slips: [(p[0] + p[1] + p[2]) / 3], step: 3 }),
        e: [`Women: ${(n[0] * p[0]) / 100} + ${(n[1] * p[1]) / 100} + ${(n[2] * p[2]) / 100} = ${women}.`, `Total employees: ${n[0]} + ${n[1]} + ${n[2]} = ${total}.`, `Percentage = ${women} / ${total} x 100 = ${show(v)}%.`] };
});
add(T, M, CUT, (r) => {
    const [x, v] = r.pick([[25, 20], [100, 50], [150, 60], [300, 75], [400, 80]]);
    const [a, b] = r.names(2);
    return { q: `${a}'s salary is ${x}% more than ${b}'s salary. By what percentage is ${b}'s salary less than ${a}'s?`, calc: `${x}/(100+${x})*100`, ...num(r, v, { ...pc, slips: [x, x / 2], step: 5 }),
        e: [`Take ${b}'s salary as 100. Then ${a}'s salary is ${100 + x}.`, `The difference is ${x}, compared with ${a}'s ${100 + x}.`, `Shortcut: ${x} / ${100 + x} x 100 = ${v}%.`] };
});
add(T, H, WORD, (r) => {
    const x = r.pick([30, 35, 40, 42, 45]);
    const total = r.int(4, 40) * 500;
    const gap = (total * (100 - 2 * x)) / 100;
    return { q: `In an election between two candidates, the losing candidate got ${x}% of the valid votes and lost by ${show(gap)} votes. How many valid votes were cast?`, calc: `${gap}*100/(100-2*${x})`, ...num(r, total, { slips: [(gap * 100) / x, (gap * 100) / (100 - x)] }),
        e: [`The winner got ${100 - x}% of the votes.`, `The winning margin is ${100 - x}% - ${x}% = ${100 - 2 * x}% of the votes, which is ${show(gap)}.`, `Total votes = ${show(gap)} x 100 / ${100 - 2 * x} = ${show(total)}.`] };
});
add(T, H, WORD, (r) => {
    const p = r.pick([33, 35, 36, 40, 45]);
    const max = r.pick([200, 300, 400, 500, 600, 800]);
    const pass = (max * p) / 100;
    const short = r.int(5, 24);
    return { q: `A student needs ${p}% of the total marks to pass an exam. The student gets ${pass - short} marks and fails by ${short} marks. What are the maximum marks for the exam?`, calc: `(${pass - short}+${short})*100/${p}`, ...num(r, max, { slips: [((pass - short) * 100) / p], step: 50 }),
        e: [`Pass mark = ${pass - short} + ${short} = ${pass}.`, `${p}% of the maximum marks is ${pass}.`, `Maximum marks = ${pass} x 100 / ${p} = ${max}.`] };
});
add(T, H, WORD, (r) => {
    const n = r.int(2, 20) * 10000;
    const x = r.pick([5, 10, 20]);
    const v = (n * (100 + x) ** 2) / 10000;
    return { q: `The population of a town is ${show(n)} and it grows by ${x}% every year. What will the population be after 2 years?`, calc: `${n}*((100+${x})/100)^2`, ...num(r, v, { slips: [(n * (100 + 2 * x)) / 100, (n * (100 + x)) / 100] }),
        e: [`After year 1: ${show(n)} x ${(100 + x) / 100} = ${show((n * (100 + x)) / 100)}.`, `After year 2: ${show((n * (100 + x)) / 100)} x ${(100 + x) / 100} = ${show(v)}.`, "The second year's growth is on the larger population, so it isn't just double the first year's."] };
});

// -------------------------------------------------------- Profit and Loss
T = "Profit and Loss";
add(T, E, WORD, (r) => {
    const c = r.int(2, 40) * 50;
    const p = r.pick([5, 10, 12, 20, 25, 30, 40]);
    const s = (c * (100 + p)) / 100;
    return { q: `A shopkeeper buys a bag for Rs. ${show(c)} and sells it for Rs. ${show(s)}. What is the profit percentage?`, calc: `(${s}-${c})/${c}*100`, ...num(r, p, { ...pc, slips: [((s - c) / s) * 100], step: 5 }),
        e: [`Profit = ${show(s)} - ${show(c)} = Rs. ${show(s - c)}.`, `Profit % = profit / cost price x 100 = ${show(s - c)} / ${show(c)} x 100 = ${p}%.`] };
});
add(T, E, CON, (r) => {
    const c = r.int(2, 40) * 50;
    const p = r.pick([10, 15, 20, 25, 30]);
    return { q: `An article costs Rs. ${show(c)}. At what price should it be sold to make a profit of ${p}%?`, calc: `${c}*(100+${p})/100`, ...num(r, (c * (100 + p)) / 100, { ...rs, slips: [(c * (100 - p)) / 100, c + p] }),
        e: ["Selling price = cost price x (100 + profit %) / 100.", `${show(c)} x ${100 + p} / 100 = Rs. ${show((c * (100 + p)) / 100)}.`] };
});
add(T, E, WORD, (r) => {
    const c = r.int(3, 40) * 100;
    const p = r.pick([5, 8, 10, 15, 20, 25]);
    const s = (c * (100 - p)) / 100;
    return { q: `A phone bought for Rs. ${show(c)} is sold for Rs. ${show(s)}. What is the loss percentage?`, calc: `(${c}-${s})/${c}*100`, ...num(r, p, { ...pc, slips: [((c - s) / s) * 100], step: 5 }),
        e: [`Loss = ${show(c)} - ${show(s)} = Rs. ${show(c - s)}.`, `Loss % = loss / cost price x 100 = ${show(c - s)} / ${show(c)} x 100 = ${p}%.`] };
});
add(T, M, CUT, (r) => {
    const [x, y] = r.pick([[10, 10], [20, 10], [20, 20], [30, 10], [30, 20], [40, 10], [25, 20], [50, 10]]);
    const v = x + y - (x * y) / 100;
    return { q: `A shop gives two successive discounts of ${x}% and ${y}%. What single discount are they equal to?`, calc: `100-(100-${x})*(100-${y})/100`, ...num(r, v, { ...pc, slips: [x + y, Math.abs(x - y)], step: 3 }),
        e: ["Shortcut for successive discounts: x + y - xy/100.", `${x} + ${y} - (${x} x ${y})/100 = ${show(v)}%.`, `Check with Rs. 100: 100 becomes ${100 - x}, then ${show(100 - v)}.`] };
});
add(T, M, WORD, (r) => {
    const l = r.pick([4, 5, 10, 15, 20, 25]);
    const c = r.int(3, 40) * 100;
    const s = (c * (100 - l)) / 100;
    return { q: `By selling a table for Rs. ${show(s)}, a carpenter loses ${l}%. What was the cost price?`, calc: `${s}*100/(100-${l})`, ...num(r, c, { ...rs, slips: [(s * (100 + l)) / 100, (s * (100 - l)) / 100] }),
        e: [`Selling price is ${100 - l}% of the cost price.`, `Cost price = ${show(s)} x 100 / ${100 - l} = Rs. ${show(c)}.`] };
});
add(T, M, DATA, (r) => {
    const c = [r.int(2, 10) * 100, r.int(2, 10) * 100, r.int(2, 10) * 100];
    const g = [r.int(1, 8) * 20, r.int(1, 8) * 20, -r.int(1, 3) * 20];
    const cost = c[0] + c[1] + c[2];
    const gain = g[0] + g[1] + g[2];
    const v = (gain / cost) * 100;
    return gain > 0 && neat(v, 1) && { q: `A trader sells three items. Pen set: cost Rs. ${c[0]}, sold for Rs. ${c[0] + g[0]}. Lamp: cost Rs. ${c[1]}, sold for Rs. ${c[1] + g[1]}. Clock: cost Rs. ${c[2]}, sold for Rs. ${c[2] + g[2]}. What is the overall profit percentage?`,
        calc: `((${c[0] + g[0]}+${c[1] + g[1]}+${c[2] + g[2]})/(${c[0]}+${c[1]}+${c[2]})-1)*100`, ...num(r, v, { ...pc, slips: [(gain / (cost + gain)) * 100], step: 2 }),
        e: [`Total cost = Rs. ${show(cost)}.`, `Total selling price = Rs. ${show(cost + gain)}, so profit = Rs. ${gain}.`, `Profit % = ${gain} / ${cost} x 100 = ${show(v)}%.`] };
});
add(T, H, WORD, (r) => {
    const [m, d] = r.pick([[40, 10], [40, 20], [50, 20], [60, 25], [25, 10], [30, 10], [50, 10], [60, 20], [80, 25]]);
    const v = ((100 + m) * (100 - d)) / 100 - 100;
    return { q: `A shopkeeper marks goods ${m}% above the cost price and then gives a discount of ${d}% on the marked price. What is the profit percentage?`, calc: `(100+${m})*(100-${d})/100-100`, ...num(r, v, { ...pc, slips: [m - d], step: 3 }),
        e: [`Take the cost price as Rs. 100. Marked price = Rs. ${100 + m}.`, `After ${d}% discount: ${100 + m} x ${(100 - d) / 100} = Rs. ${show(100 + v)}.`, `Profit = ${show(v)} on 100, which is ${show(v)}%.`] };
});
add(T, H, CUT, (r) => {
    const [x, y] = r.pick([[12, 10], [25, 20], [15, 12], [20, 16], [24, 20], [18, 15], [30, 24], [10, 8], [11, 10], [33, 30]]);
    return { q: `The cost price of ${x} articles is equal to the selling price of ${y} articles. What is the profit percentage?`, calc: `(${x}-${y})/${y}*100`, ...num(r, ((x - y) / y) * 100, { ...pc, slips: [((x - y) / x) * 100], step: 5 }),
        e: [`Let each article cost Re. 1. Then ${y} articles are sold for Rs. ${x}.`, `${y} articles cost Rs. ${y}, so the profit is Rs. ${x - y}.`, `Profit % = ${x - y} / ${y} x 100 = ${show(((x - y) / y) * 100)}%.`] };
});
add(T, H, CUT, (r) => {
    const p = r.pick([5, 10, 15, 20, 25, 30]);
    const v = (p * p) / 100;
    return { q: `Two watches are sold at the same price. One is sold at a profit of ${p}% and the other at a loss of ${p}%. What is the overall loss percentage?`, calc: `${p}^2/100`, ...num(r, v, { ...pc, slips: [p, (2 * p) / 10], step: 1 }),
        e: [`When two items have the same selling price and equal profit and loss %, there is always a loss.`, `Loss % = (common %)^2 / 100 = ${p} x ${p} / 100 = ${show(v)}%.`] };
});

// ------------------------------------------- Simple and Compound Interest
T = "Simple and Compound Interest";
add(T, E, CON, (r) => {
    const p = r.int(2, 40) * 500;
    const [t, i] = [r.int(2, 6), r.pick([4, 5, 6, 8, 10, 12])];
    return { q: `Find the simple interest on Rs. ${show(p)} at ${i}% per year for ${t} years.`, calc: `${p}*${i}*${t}/100`, ...num(r, (p * i * t) / 100, { ...rs, slips: [(p * i) / 100, p + (p * i * t) / 100] }),
        e: ["Simple interest = P x R x T / 100.", `${show(p)} x ${i} x ${t} / 100 = Rs. ${show((p * i * t) / 100)}.`] };
});
add(T, E, WORD, (r) => {
    const p = r.int(2, 30) * 1000;
    const [t, i] = [r.int(2, 5), r.pick([5, 6, 8, 9, 10])];
    const v = p + (p * i * t) / 100;
    return { q: `Rs. ${show(p)} is lent at ${i}% simple interest per year. What total amount is returned after ${t} years?`, calc: `${p}*(1+${i}*${t}/100)`, ...num(r, v, { ...rs, slips: [(p * i * t) / 100, p + (p * i) / 100] }),
        e: [`Interest = ${show(p)} x ${i} x ${t} / 100 = Rs. ${show((p * i * t) / 100)}.`, `Amount = principal + interest = Rs. ${show(v)}.`] };
});
add(T, E, CUT, (r) => {
    const t = r.pick([4, 5, 8, 10, 20, 25]);
    return { q: `A sum of money doubles itself in ${t} years at simple interest. What is the yearly rate of interest?`, calc: `100/${t}`, ...num(r, 100 / t, { ...pc, slips: [200 / t], step: 2.5 }),
        e: ["To double, the interest must equal the principal, which is 100% of it.", `That 100% is earned over ${t} years: 100 / ${t} = ${show(100 / t)}% per year.`] };
});
add(T, M, CON, (r) => {
    const p = r.int(1, 20) * 2000;
    const i = r.pick([5, 10, 15, 20]);
    const v = p * ((1 + i / 100) ** 2 - 1);
    return { q: `Find the compound interest on Rs. ${show(p)} at ${i}% per year for 2 years, compounded yearly.`, calc: `${p}*((1+${i}/100)^2-1)`, ...num(r, Number(v.toFixed(4)), { ...rs, slips: [(p * i * 2) / 100, Number((p * (1 + i / 100) ** 2).toFixed(4))] }),
        e: [`Amount = ${show(p)} x (1 + ${i}/100)^2 = Rs. ${show(p + v)}.`, `Compound interest = amount - principal = ${show(p + v)} - ${show(p)} = Rs. ${show(v)}.`] };
});
add(T, M, WORD, (r) => {
    const p = r.int(2, 30) * 500;
    const [t, i] = [r.int(2, 6), r.pick([4, 5, 8, 10, 12])];
    const si = (p * i * t) / 100;
    return { q: `In how many years will Rs. ${show(p)} earn Rs. ${show(si)} as simple interest at ${i}% per year?`, calc: `${si}*100/(${p}*${i})`, ...num(r, t, { post: " years", step: 1 }),
        e: ["T = SI x 100 / (P x R).", `${show(si)} x 100 / (${show(p)} x ${i}) = ${t} years.`] };
});
add(T, M, WORD, (r) => {
    const p = r.int(2, 20) * 1000;
    const [t, i] = [r.int(2, 5), r.pick([5, 6, 7, 8, 9, 11, 12])];
    const a = p + (p * i * t) / 100;
    return { q: `Rs. ${show(p)} becomes Rs. ${show(a)} in ${t} years at simple interest. What is the yearly rate of interest?`, calc: `(${a}-${p})*100/(${p}*${t})`, ...num(r, i, { ...pc, slips: [i * t], step: 1 }),
        e: [`Interest = ${show(a)} - ${show(p)} = Rs. ${show(a - p)}.`, `R = SI x 100 / (P x T) = ${show(a - p)} x 100 / (${show(p)} x ${t}) = ${i}%.`] };
});
add(T, H, CUT, (r) => {
    const i = r.pick([4, 5, 8, 10, 12, 15, 20]);
    const p = r.int(1, 24) * 2500;
    const v = (p * i * i) / 10000;
    return { q: `What is the difference between compound interest and simple interest on Rs. ${show(p)} for 2 years at ${i}% per year?`, calc: `${p}*((1+${i}/100)^2-1)-${p}*${i}*2/100`, ...num(r, v, { ...rs, slips: [(p * i) / 100, 2 * v] }),
        e: ["For 2 years, CI - SI = P x (R/100)^2.", `${show(p)} x (${i}/100)^2 = Rs. ${show(v)}.`] };
});
add(T, H, WORD, (r) => {
    const i = r.pick([10, 20]);
    const p = r.int(1, 20) * 4000;
    const v = Number((p * (1 + i / 200) ** 2).toFixed(4));
    return { q: `Rs. ${show(p)} is invested for 1 year at ${i}% per year, compounded half-yearly. What amount is received at the end?`, calc: `${p}*(1+${i}/200)^2`, ...num(r, v, { ...rs, slips: [(p * (100 + i)) / 100] }),
        e: [`Half-yearly means 2 periods at ${i / 2}% each.`, `Amount = ${show(p)} x (1 + ${i / 2}/100)^2 = Rs. ${show(v)}.`] };
});
add(T, H, CON, (r) => {
    const i = r.pick([10, 20]);
    const p = r.int(1, 20) * 1000;
    const v = Number((p * ((1 + i / 100) ** 3 - 1)).toFixed(4));
    return { q: `Find the compound interest on Rs. ${show(p)} for 3 years at ${i}% per year, compounded yearly.`, calc: `${p}*((1+${i}/100)^3-1)`, ...num(r, v, { ...rs, slips: [(p * i * 3) / 100, Number((p * ((1 + i / 100) ** 2 - 1)).toFixed(4))] }),
        e: [`Amount = ${show(p)} x (1 + ${i}/100)^3 = Rs. ${show(p + v)}.`, `Compound interest = ${show(p + v)} - ${show(p)} = Rs. ${show(v)}.`] };
});

// ---------------------------------------------------------- Time and Work
T = "Time and Work";
const PAIRS = [[3, 6], [4, 12], [6, 12], [10, 15], [12, 24], [20, 30], [15, 30], [9, 18], [20, 5], [30, 45], [24, 40], [18, 36], [12, 36], [21, 28], [16, 48]];
add(T, E, WORD, (r) => {
    const [a, b] = r.pick(PAIRS);
    const [x, y] = r.names(2);
    const v = (a * b) / (a + b);
    return { q: `${x} can finish a job in ${a} days and ${y} can finish it in ${b} days. How many days will they take working together?`, calc: `1/(1/${a}+1/${b})`, ...num(r, v, { post: " days", slips: [(a + b) / 2, Math.abs(a - b)], step: 1 }),
        e: [`In one day they do 1/${a} + 1/${b} = 1/${v} of the job.`, `So together they need ${v} days. (Shortcut: ab / (a + b).)`] };
});
add(T, E, WORD, (r) => {
    const [m, d] = [r.int(4, 20), r.int(4, 20)];
    const n = r.int(2, 24);
    return n !== m && Number.isInteger((m * d) / n) && { q: `${m} workers can build a wall in ${d} days. How many days will ${n} workers take, working at the same speed?`, calc: `${m}*${d}/${n}`, ...num(r, (m * d) / n, { post: " days", slips: [(n * d) / m], step: 2 }),
        e: [`Total work = ${m} x ${d} = ${m * d} worker-days.`, `${m * d} / ${n} = ${(m * d) / n} days.`] };
});
add(T, E, CON, (r) => {
    const [a, k] = [r.int(5, 20), r.int(2, 4)];
    return { q: `A machine completes a task in ${a * k} hours. What fraction of the task does it complete in ${k} hours?`, calc: `${k}/${a * k}`, ...fraction(r, 1, a, [[1, a + 1], [1, a - 1], [k, a]]),
        e: [`In 1 hour it completes 1/${a * k} of the task.`, `In ${k} hours: ${k}/${a * k} = 1/${a}.`] };
});
add(T, M, WORD, (r) => {
    const [a, b] = r.pick(PAIRS);
    const t = (a * b) / (a + b);
    const [x, y] = r.names(2);
    return { q: `${x} and ${y} together finish a project in ${t} days. ${x} alone takes ${a} days. How many days will ${y} alone take?`, calc: `1/(1/${t}-1/${a})`, ...num(r, b, { post: " days", slips: [a - t, a + t], step: 3 }),
        e: [`${y}'s work in one day = 1/${t} - 1/${a} = 1/${b}.`, `So ${y} alone takes ${b} days.`] };
});
add(T, M, WORD, (r) => {
    const [a, b] = r.pick([[4, 6], [6, 8], [10, 15], [12, 18], [6, 10], [8, 12], [20, 30], [5, 6], [9, 12], [3, 4], [12, 20]]);
    const v = (a * b) / (b - a);
    return { q: `A pipe can fill a tank in ${a} hours, and a leak can empty the full tank in ${b} hours. If both work together, how long will it take to fill the empty tank?`, calc: `1/(1/${a}-1/${b})`, ...num(r, v, { post: " hours", slips: [b - a, a + b], step: 4 }),
        e: [`In one hour the tank gains 1/${a} - 1/${b} = 1/${v} of its volume.`, `So it takes ${v} hours to fill.`] };
});
add(T, M, WORD, (r) => {
    const [a, b, c, v] = r.pick([[10, 12, 15, 4], [6, 8, 24, 3], [12, 15, 20, 5], [8, 12, 24, 4], [20, 30, 60, 10], [6, 12, 4, 2], [10, 15, 30, 5], [24, 30, 40, 10], [9, 12, 36, 4.5]]);
    const [x, y, z] = r.names(3);
    return { q: `${x}, ${y} and ${z} can each complete a piece of work in ${a}, ${b} and ${c} days. In how many days will all three complete it together?`, calc: `1/(1/${a}+1/${b}+1/${c})`, ...num(r, v, { post: " days", slips: [(a + b + c) / 3], step: 1 }),
        e: [`Work done in one day = 1/${a} + 1/${b} + 1/${c} = 1/${v}.`, `Together they finish in ${v} days.`] };
});
add(T, H, WORD, (r) => {
    const a = r.pick([10, 12, 15, 20, 24, 30]);
    const b = r.pick([12, 15, 18, 20, 24, 30, 36, 40]);
    const d = r.int(2, a - 2);
    const v = ((a - d) * b) / a;
    const [x, y] = r.names(2);
    return a !== b && Number.isInteger(v) && v > 1 && { q: `${x} can do a job in ${a} days and ${y} can do it in ${b} days. ${x} works alone for ${d} days and leaves. How many days will ${y} take to finish the rest?`, calc: `(1-${d}/${a})*${b}`, ...num(r, v, { post: " days", slips: [b - d, (d * b) / a], step: 2 }),
        e: [`${x} completes ${d}/${a} of the job, so ${frac(a - d, a)} is left.`, `${y} needs ${frac(a - d, a)} x ${b} = ${v} days.`] };
});
add(T, H, WORD, (r) => {
    const [a, b] = r.pick([[6, 8], [10, 15], [12, 20], [8, 12], [9, 15], [6, 10], [5, 7], [12, 18]]);
    const unit = r.int(3, 20) * 50;
    const g = gcd(a, b);
    const total = unit * ((a + b) / g);
    const [x, y] = r.names(2);
    return { q: `${x} can finish a job in ${a} days and ${y} in ${b} days. They work together and earn Rs. ${show(total)}. What is ${x}'s fair share?`, calc: `${total}*${b}/(${a}+${b})`, ...num(r, (unit * b) / g, { ...rs, slips: [(unit * a) / g, total / 2] }),
        e: [`Pay is shared in the ratio of work done per day: 1/${a} : 1/${b} = ${b / g}:${a / g}.`, `${x}'s share = ${show(total)} x ${b / g}/${(a + b) / g} = Rs. ${show((unit * b) / g)}.`] };
});
add(T, H, WORD, (r) => {
    const k = r.int(2, 12) * 3;
    const [x, y] = r.names(2);
    return { q: `${x} works twice as fast as ${y} and finishes a job ${k} days earlier than ${y} would. How many days will they take together?`, calc: `1/(1/${k}+1/(2*${k}))`, ...num(r, (2 * k) / 3, { post: " days", slips: [k, k / 3], step: 2 }),
        e: [`Let ${x} take d days. Then ${y} takes 2d days, and 2d - d = ${k}, so d = ${k}.`, `${x} takes ${k} days and ${y} takes ${2 * k} days.`, `Together: (${k} x ${2 * k}) / (${k} + ${2 * k}) = ${(2 * k) / 3} days.`] };
});

// ------------------------------------------------ Time, Speed and Distance
T = "Time, Speed and Distance";
add(T, E, CON, (r) => {
    const [s, t] = [r.int(4, 18) * 5, r.int(2, 9)];
    return { q: `A car travels at ${s} km/h for ${t} hours. How far does it go?`, calc: `${s}*${t}`, ...num(r, s * t, { post: " km", slips: [s + t] }), e: ["Distance = speed x time.", `${s} x ${t} = ${s * t} km.`] };
});
add(T, E, CUT, (r) => {
    const s = r.int(2, 8) * 18;
    return { q: `Convert ${s} km/h into metres per second.`, calc: `${s}*5/18`, ...num(r, (s * 5) / 18, { post: " m/s", slips: [(s * 18) / 5], step: 5 }), e: ["To change km/h into m/s, multiply by 5/18.", `${s} x 5/18 = ${(s * 5) / 18} m/s.`] };
});
add(T, E, WORD, (r) => {
    const [s, t] = [r.int(6, 18) * 5, r.pick([2, 2.5, 3, 3.5, 4, 5, 6])];
    return { q: `A bus covers ${show(s * t)} km at an average speed of ${s} km/h. How many hours does the journey take?`, calc: `${s * t}/${s}`, ...num(r, t, { post: " hours", step: 0.5 }), e: ["Time = distance / speed.", `${show(s * t)} / ${s} = ${t} hours.`] };
});
add(T, M, CUT, (r) => {
    const [x, y] = r.pick([[40, 60], [30, 60], [20, 30], [60, 90], [40, 120], [30, 20], [60, 40], [45, 90], [50, 75], [80, 120], [36, 45]]);
    const v = (2 * x * y) / (x + y);
    return { q: `A man drives to work at ${x} km/h and returns along the same road at ${y} km/h. What is his average speed for the whole trip?`, calc: `2/(1/${x}+1/${y})`, ...num(r, v, { post: " km/h", slips: [(x + y) / 2], step: 3 }),
        e: ["For equal distances, average speed = 2xy / (x + y), not the simple average.", `2 x ${x} x ${y} / (${x} + ${y}) = ${show(v)} km/h.`] };
});
add(T, M, WORD, (r) => {
    const [s, t] = [r.pick([36, 54, 72, 90, 108]), r.int(6, 24)];
    const l = (s * 5 * t) / 18;
    return { q: `A train ${l} m long is running at ${s} km/h. How many seconds will it take to pass a pole?`, calc: `${l}/(${s}*5/18)`, ...num(r, t, { post: " seconds", slips: [l / s], step: 2 }),
        e: [`Speed = ${s} x 5/18 = ${(s * 5) / 18} m/s.`, `To pass a pole, the train covers its own length: ${l} / ${(s * 5) / 18} = ${t} seconds.`] };
});
add(T, M, DATA, (r) => {
    const s = [r.int(4, 9) * 10, r.int(4, 9) * 10, r.int(4, 9) * 10];
    const t = [r.int(1, 3), r.int(1, 3), r.int(1, 3)];
    const d = s.map((speed, i) => speed * t[i]);
    const [D, h] = [d[0] + d[1] + d[2], t[0] + t[1] + t[2]];
    return neat(D / h, 1) && new Set(s).size === 3 && { q: `A trip has three parts. City road: ${d[0]} km in ${t[0]} h. Highway: ${d[1]} km in ${t[1]} h. Hill road: ${d[2]} km in ${t[2]} h. What is the average speed for the whole trip?`, calc: `(${d.join("+")})/(${t.join("+")})`, ...num(r, D / h, { post: " km/h", slips: [(s[0] + s[1] + s[2]) / 3], step: 4 }),
        e: ["Average speed = total distance / total time.", `Total distance = ${d.join(" + ")} = ${D} km. Total time = ${h} hours.`, `${D} / ${h} = ${show(D / h)} km/h.`] };
});
add(T, H, WORD, (r) => {
    const [a, b] = r.pick([[36, 54], [54, 36], [40, 50], [60, 48], [45, 63], [72, 54], [50, 58]]);
    const speed = ((a + b) * 5) / 18;
    const t = r.int(6, 16);
    const total = speed * t;
    const l = Math.round((total * r.pick([0.4, 0.45, 0.55, 0.6])) / 10) * 10;
    return Number.isInteger(total) && { q: `Two trains, ${l} m and ${total - l} m long, run towards each other on parallel tracks at ${a} km/h and ${b} km/h. How many seconds do they take to pass each other completely?`, calc: `(${l}+${total - l})/((${a}+${b})*5/18)`, ...num(r, t, { post: " seconds", slips: [Math.round(total / ((a * 5) / 18))], step: 2 }),
        e: [`They move in opposite directions, so the speeds add: ${a} + ${b} = ${a + b} km/h = ${show(speed)} m/s.`, `Distance to cover = both lengths = ${l} + ${total - l} = ${total} m.`, `Time = ${total} / ${show(speed)} = ${t} seconds.`] };
});
add(T, H, WORD, (r) => {
    const [boat, stream, t] = [r.int(8, 20), r.int(2, 5), r.int(2, 5)];
    const [d, u] = [(boat + stream) * t, (boat - stream) * t];
    return { q: `A boat goes ${d} km downstream in ${t} hours and ${u} km upstream in ${t} hours. What is the speed of the stream?`, calc: `(${d}/${t}-${u}/${t})/2`, ...num(r, stream, { post: " km/h", slips: [2 * stream, boat], step: 1 }),
        e: [`Downstream speed = ${d}/${t} = ${boat + stream} km/h. Upstream speed = ${u}/${t} = ${boat - stream} km/h.`, `Speed of stream = (${boat + stream} - ${boat - stream}) / 2 = ${stream} km/h.`] };
});
add(T, H, WORD, (r) => {
    const [slow, gain, t] = [r.int(6, 12) * 5, r.int(2, 6) * 5, r.int(2, 6)];
    const lead = (gain * t) / slow;
    return neat(lead, 1) && lead >= 0.5 && { q: `A bus leaves a station at ${slow} km/h. A car leaves the same station ${lead} hours later at ${slow + gain} km/h along the same road. How many hours after the car starts will it catch the bus?`, calc: `${slow}*${lead}/(${slow + gain}-${slow})`, ...num(r, t, { post: " hours", slips: [t + lead], step: 1 }),
        e: [`When the car starts, the bus is ${slow} x ${lead} = ${show(slow * lead)} km ahead.`, `The car gains ${gain} km every hour.`, `Time to catch up = ${show(slow * lead)} / ${gain} = ${t} hours.`] };
});

// --------------------------------------------------------- Number Systems
T = "Number Systems";
add(T, E, CON, (r) => {
    const [n, d] = [r.int(120, 990), r.int(6, 13)];
    const v = n % d;
    return v > 0 && { q: `What is the remainder when ${n} is divided by ${d}?`, calc: `${n}-${d}*${Math.floor(n / d)}`, ...num(r, v, { step: 1, slips: [d - v] }), e: [`${d} x ${Math.floor(n / d)} = ${n - v}.`, `${n} - ${n - v} = ${v}, so the remainder is ${v}.`] };
});
add(T, E, CON, (r) => {
    const [a, b] = [r.int(2, 12) * 2, r.int(3, 15) * 3];
    return a !== b && gcd(a, b) > 1 && { q: `What is the least common multiple (LCM) of ${a} and ${b}?`, calc: `${a}*${b}/${gcd(a, b)}`, ...num(r, lcm(a, b), { slips: [a * b, gcd(a, b)] }), e: [`HCF of ${a} and ${b} is ${gcd(a, b)}.`, `LCM = (${a} x ${b}) / HCF = ${a * b} / ${gcd(a, b)} = ${lcm(a, b)}.`] };
});
add(T, E, CON, (r) => {
    const g = r.int(4, 18);
    const [x, y] = r.pick([[2, 3], [3, 4], [3, 5], [4, 5], [5, 6], [5, 7], [4, 7], [2, 5]]);
    return { q: `What is the highest common factor (HCF) of ${g * x} and ${g * y}?`, calc: `${g * x}*${g * y}/${g * x * y}`, ...num(r, g, { slips: [g * x * y, g * 2], step: 2 }), e: [`${g * x} = ${g} x ${x} and ${g * y} = ${g} x ${y}.`, `${x} and ${y} share no common factor, so the HCF is ${g}.`] };
});
add(T, M, CUT, (r) => {
    const [a, n] = [r.pick([2, 3, 4, 7, 8, 9, 12, 13, 17, 18, 23, 27]), r.int(15, 99)];
    let digit = 1;
    const cycle = [];
    for (let i = 1; i <= 4; i += 1) { digit = (digit * a) % 10; cycle.push(digit); }
    const v = cycle[(n - 1) % 4];
    return { q: `What is the units digit of ${a}^${n}?`, calc: "", a: String(v), w: r.shuffle([1, 2, 3, 4, 6, 7, 8, 9].filter((x) => x !== v)).slice(0, 3).map(String),
        e: [`The units digits of the powers of ${a} repeat every 4 steps: ${cycle.join(", ")}.`, `${n} divided by 4 leaves remainder ${n % 4}, so use position ${n % 4 || 4} in the cycle.`, `The units digit is ${v}.`] };
});
add(T, M, CON, (r) => {
    const [a, b, c] = [r.int(1, 4), r.int(1, 3), r.int(0, 2)];
    const n = 2 ** a * 3 ** b * 5 ** c;
    return n > 20 && { q: `How many factors (divisors) does ${n} have, including 1 and ${n}?`, calc: `(${a}+1)*(${b}+1)*(${c}+1)`, ...num(r, (a + 1) * (b + 1) * (c + 1), { slips: [a + b + c], step: 2 }),
        e: [`Prime factorisation: ${n} = 2^${a} x 3^${b}${c ? ` x 5^${c}` : ""}.`, "Add 1 to each power and multiply.", `(${a}+1) x (${b}+1)${c ? ` x (${c}+1)` : ""} = ${(a + 1) * (b + 1) * (c + 1)} factors.`] };
});
add(T, M, CUT, (r) => {
    const n = r.int(12, 60);
    return { q: `What is the sum of the first ${n} natural numbers?`, calc: `${n}*(${n}+1)/2`, ...num(r, (n * (n + 1)) / 2, { slips: [n * (n + 1), (n * (n - 1)) / 2], step: n }), e: ["Sum of the first n natural numbers = n(n + 1) / 2.", `${n} x ${n + 1} / 2 = ${show((n * (n + 1)) / 2)}.`] };
});
add(T, H, WORD, (r) => {
    const [a, b, c] = r.pick([[4, 6, 9], [5, 6, 8], [6, 8, 12], [8, 12, 15], [9, 12, 15], [6, 9, 15], [10, 12, 15]]);
    const k = r.int(1, 3);
    const L = lcm(lcm(a, b), c);
    return { q: `What is the smallest number greater than ${k} that leaves a remainder of ${k} when divided by ${a}, ${b} and ${c}?`, calc: `${L}+${k}`, ...num(r, L + k, { slips: [L, L - k, a * b * c + k] }), e: [`LCM of ${a}, ${b} and ${c} is ${L}.`, `Add the common remainder: ${L} + ${k} = ${L + k}.`] };
});
add(T, H, CUT, (r) => {
    const n = r.int(5, 30) * 5 + r.int(0, 4);
    let v = 0;
    const parts = [];
    for (let d = 5; d <= n; d *= 5) { v += Math.floor(n / d); parts.push(Math.floor(n / d)); }
    return { q: `How many zeros are there at the end of ${n}! (${n} factorial)?`, calc: parts.join("+"), ...num(r, v, { slips: [Math.floor(n / 5), Math.floor(n / 10)], step: 1 }),
        e: ["Each zero needs a factor of 10 = 2 x 5. There are always enough 2s, so count the 5s.", `Whole parts of ${n}/5${n >= 25 ? `, ${n}/25` : ""}${n >= 125 ? `, ${n}/125` : ""}: ${parts.join(" + ")} = ${v}.`] };
});
add(T, H, WORD, (r) => {
    const g = r.int(12, 40);
    const [x, y] = r.pick([[2, 3], [3, 4], [3, 5], [4, 5], [5, 7], [5, 6]]);
    const k = r.int(2, 9);
    return { q: `What is the largest number that divides ${g * x + k} and ${g * y + k}, leaving a remainder of ${k} each time?`, calc: `(${g * y + k}-${k})/${y}`, ...num(r, g, { slips: [g + k, g * 2], step: 3 }), e: [`Subtract the remainder: ${g * x + k} - ${k} = ${g * x} and ${g * y + k} - ${k} = ${g * y}.`, `The answer is the HCF of ${g * x} and ${g * y}, which is ${g}.`] };
});

// --------------------------------------------------------------- Averages
T = "Averages";
add(T, E, CON, (r) => {
    const n = Array.from({ length: 5 }, () => r.int(10, 60));
    const s = n.reduce((a, b) => a + b, 0);
    return s % 5 === 0 && { q: `Find the average of ${n.slice(0, 4).join(", ")} and ${n[4]}.`, calc: `(${n.join("+")})/5`, ...num(r, s / 5, { slips: [s / 4, [...n].sort((a, b) => a - b)[2]], step: 2 }), e: [`Sum = ${n.join(" + ")} = ${s}.`, `Average = ${s} / 5 = ${s / 5}.`] };
});
add(T, E, WORD, (r) => {
    const [n, a] = [r.int(6, 40), r.int(12, 80)];
    return { q: `The average mark of ${n} students is ${a}. What is the total of all their marks?`, calc: `${n}*${a}`, ...num(r, n * a, { slips: [n + a], step: a }), e: ["Total = average x number of students.", `${a} x ${n} = ${show(a * n)}.`] };
});
add(T, E, CUT, (r) => {
    const n = r.int(8, 60);
    const even = r.pick([true, false]);
    const v = even ? n + 1 : n;
    return { q: `What is the average of the first ${n} ${even ? "even" : "odd"} natural numbers?`, calc: even ? `(2+2*${n})/2` : `(1+2*${n}-1)/2`, ...num(r, v, { slips: [even ? n : n + 1, 2 * n], step: 2 }), e: ["For evenly spaced numbers, the average is (first + last) / 2.", `(${even ? 2 : 1} + ${even ? 2 * n : 2 * n - 1}) / 2 = ${v}.`] };
});
add(T, M, WORD, (r) => {
    const [n, a, k] = [r.int(5, 30), r.int(16, 40), r.int(1, 2)];
    const v = (a + k) * (n + 1) - a * n;
    return { q: `The average age of ${n} people is ${a} years. When one more person joins, the average becomes ${a + k} years. How old is the new person?`, calc: `(${a}+${k})*(${n}+1)-${a}*${n}`, ...num(r, v, { post: " years", slips: [a + k, a + n], step: 3 }),
        e: [`Old total = ${n} x ${a} = ${n * a}.`, `New total = ${n + 1} x ${a + k} = ${(n + 1) * (a + k)}.`, `New person's age = ${(n + 1) * (a + k)} - ${n * a} = ${v} years.`] };
});
add(T, M, WORD, (r) => {
    const [n, k, w] = [r.int(5, 20), r.pick([1.5, 2, 2.5, 3]), r.int(45, 65)];
    const v = w + n * k;
    return { q: `The average weight of ${n} players rises by ${k} kg when a player weighing ${w} kg is replaced by a new one. What is the new player's weight?`, calc: `${w}+${n}*${k}`, ...num(r, v, { post: " kg", slips: [w + k, w + n], step: 3 }), e: [`The total weight rises by ${n} x ${k} = ${show(n * k)} kg.`, `New player = ${w} + ${show(n * k)} = ${show(v)} kg.`] };
});
add(T, M, DATA, (r) => {
    const s = Array.from({ length: 5 }, () => r.int(10, 60) * 10);
    const t = s.reduce((a, b) => a + b, 0);
    return { q: `Daily sales of a shop: Monday Rs. ${s[0]}, Tuesday Rs. ${s[1]}, Wednesday Rs. ${s[2]}, Thursday Rs. ${s[3]}, Friday Rs. ${s[4]}. What are the average daily sales?`, calc: `(${s.join("+")})/5`, ...num(r, t / 5, { ...rs, slips: [t / 6, t / 4], step: 12 }), e: [`Total = ${s.join(" + ")} = Rs. ${show(t)}.`, `Average = ${show(t)} / 5 = Rs. ${show(t / 5)}.`] };
});
add(T, H, WORD, (r) => {
    const [n, m] = [r.int(2, 6) * 10, r.int(2, 6) * 10];
    const [a, b] = [r.int(50, 70), r.int(71, 90)];
    const v = (n * a + m * b) / (n + m);
    return n !== m && neat(v, 1) && { q: `Section A has ${n} students with an average of ${a} marks. Section B has ${m} students with an average of ${b} marks. What is the average mark of all the students?`, calc: `(${n}*${a}+${m}*${b})/(${n}+${m})`, ...num(r, v, { slips: [(a + b) / 2], step: 2 }),
        e: [`Total marks = ${n} x ${a} + ${m} x ${b} = ${show(n * a + m * b)}.`, `Total students = ${n + m}.`, `Average = ${show(n * a + m * b)} / ${n + m} = ${show(v)}.`] };
});
add(T, H, WORD, (r) => {
    const [n, k] = [r.int(10, 25), r.int(2, 4)];
    const v = r.int(25, 45);
    const s = v + (n - 1) * k;
    return { q: `A batsman scores ${s} runs in his ${n}th innings, and his average rises by ${k} runs. What is his average after the ${n}th innings?`.replace(/(\d+)th innings/g, (m, x) => `${x}${["th", "st", "nd", "rd"][x % 10 < 4 && Math.floor(x / 10) !== 1 ? x % 10 : 0]} innings`), calc: `${s}-(${n}-1)*${k}`, ...num(r, v, { slips: [v - k, s / 2], step: 2 }),
        e: [`Let the new average be A. The old average over ${n - 1} innings was A - ${k}.`, `${n - 1}(A - ${k}) + ${s} = ${n}A, so A = ${s} - ${n - 1} x ${k}.`, `A = ${v}.`] };
});
add(T, H, WORD, (r) => {
    const [n, a] = [r.pick([10, 20, 25, 40, 50]), r.int(30, 70)];
    const [right, wrong] = [r.int(50, 95), r.int(10, 45)];
    const v = a + (right - wrong) / n;
    return neat(v, 2) && { q: `The average of ${n} numbers was worked out as ${a}. Later it was found that ${right} had been read as ${wrong} by mistake. What is the correct average?`, calc: `(${n}*${a}-${wrong}+${right})/${n}`, ...num(r, v, { slips: [a - (right - wrong) / n], step: 1 }),
        e: [`Correct total = ${n * a} - ${wrong} + ${right} = ${n * a - wrong + right}.`, `Correct average = ${n * a - wrong + right} / ${n} = ${show(v)}.`] };
});

// --------------------------------------------------- Ratio and Proportion
T = "Ratio and Proportion";
const RATIOS = [[2, 3], [3, 4], [3, 5], [4, 5], [2, 5], [5, 7], [1, 4], [5, 8], [4, 7], [1, 2]];
add(T, E, WORD, (r) => {
    const [a, b] = r.pick(RATIOS);
    const u = r.int(3, 30) * 20;
    const [x, y] = r.names(2);
    return { q: `Rs. ${show(u * (a + b))} is divided between ${x} and ${y} in the ratio ${a}:${b}. How much does ${y} get?`, calc: `${u * (a + b)}*${b}/(${a}+${b})`, ...num(r, u * b, { ...rs, slips: [u * a, (u * (a + b)) / 2] }), e: [`Total parts = ${a} + ${b} = ${a + b}. One part = ${show(u * (a + b))} / ${a + b} = Rs. ${show(u)}.`, `${y} gets ${b} x ${show(u)} = Rs. ${show(u * b)}.`] };
});
add(T, E, CON, (r) => {
    const [a, b] = r.pick(RATIOS);
    const k = r.int(3, 12);
    return { q: `If ${a} : ${b} = ${a * k} : x, what is the value of x?`, calc: `${b}*${a * k}/${a}`, ...num(r, b * k, { slips: [a * k + b, a * k], step: b }), e: ["In a proportion, the product of the outer terms equals the product of the inner terms.", `${a}x = ${b} x ${a * k}, so x = ${a * b * k} / ${a} = ${b * k}.`] };
});
add(T, E, CON, (r) => {
    const [a, b] = r.pick(RATIOS);
    const k = r.int(4, 16);
    return { q: `Write the ratio ${a * k} : ${b * k} in its simplest form.`, calc: "", ...ratio(r, a, b), e: [`The HCF of ${a * k} and ${b * k} is ${k}.`, `Divide both by ${k}: ${a}:${b}.`] };
});
add(T, M, CON, (r) => {
    const [a, b] = r.pick(RATIOS);
    const [c, d] = r.pick(RATIOS);
    const g = gcd(a * c, b * d);
    return b !== c && { q: `If A : B = ${a}:${b} and B : C = ${c}:${d}, what is A : C?`, calc: "", ...ratio(r, a * c, b * d, [[a, d], [a * d, b * c]]), e: [`A/C = (A/B) x (B/C) = ${a}/${b} x ${c}/${d} = ${a * c}/${b * d}.`, `So A : C = ${(a * c) / g}:${(b * d) / g}.`] };
});
add(T, M, WORD, (r) => {
    const [a, b] = r.pick([[3, 4], [4, 5], [2, 3], [5, 6], [3, 5], [5, 7]]);
    const [k, t] = [r.int(3, 9), r.int(4, 12)];
    const [x, y] = r.names(2);
    const [p, q] = [a * k + t, b * k + t];
    const g = gcd(p, q);
    const now = [`${a}:${b}`, `${p / g}:${q / g}`];
    return a * (q / g) !== b * (p / g) && { q: `The ages of ${x} and ${y} are in the ratio ${now[0]}. After ${t} years the ratio will be ${now[1]}. How old is ${y} now?`, calc: `${b}*${t}*(${q / g}-${p / g})/(${b}*${p / g}-${a}*${q / g})`, ...num(r, b * k, { post: " years", slips: [a * k, b * k + t], step: b }),
        e: [`Let the ages be ${a}n and ${b}n.`, `(${a}n + ${t}) / (${b}n + ${t}) = ${p / g}/${q / g}, which gives n = ${k}.`, `${y} is ${b} x ${k} = ${b * k} years old.`] };
});
add(T, M, WORD, (r) => {
    const [a, b, c] = r.pick([[2, 3, 4], [3, 4, 5], [1, 2, 3], [2, 3, 5], [4, 3, 2]]);
    const k = r.int(5, 30) * 2;
    const total = k * (a + 2 * b + 5 * c);
    return { q: `A bag has Re. 1, Rs. 2 and Rs. 5 coins in the ratio ${a}:${b}:${c}. The total value is Rs. ${show(total)}. How many Rs. 2 coins are there?`, calc: `${b}*${total}/(${a}+2*${b}+5*${c})`, ...num(r, b * k, { slips: [a * k, c * k, k] }), e: [`Let there be ${a}n, ${b}n and ${c}n coins.`, `Value = ${a}n + ${2 * b}n + ${5 * c}n = ${a + 2 * b + 5 * c}n = ${show(total)}, so n = ${k}.`, `Rs. 2 coins = ${b} x ${k} = ${b * k}.`] };
});
add(T, H, WORD, (r) => {
    const [a, b] = r.pick([[4, 1], [3, 1], [5, 2], [7, 3], [3, 2], [5, 1]]);
    const [c, d] = r.pick([[2, 1], [1, 1], [3, 2], [4, 3], [5, 3]]);
    const u = r.int(2, 9) * c;
    const v = (a * u * d) / c - b * u;
    return v > 0 && Number.isInteger(v) && { q: `A ${u * (a + b)}-litre mixture has milk and water in the ratio ${a}:${b}. How many litres of water must be added to make the ratio ${c}:${d}?`, calc: `${a * u}*${d}/${c}-${b * u}`, ...num(r, v, { post: " litres", slips: [(a * u * d) / c, b * u], step: 3 }),
        e: [`Milk = ${a * u} litres and water = ${b * u} litres. The milk doesn't change.`, `For ${c}:${d}, water needed = ${a * u} x ${d}/${c} = ${(a * u * d) / c} litres.`, `Water to add = ${(a * u * d) / c} - ${b * u} = ${v} litres.`] };
});
add(T, H, WORD, (r) => {
    const [x, y] = r.names(2);
    const [p, q] = [r.int(4, 12) * 1000, r.int(4, 12) * 1000];
    const [m, n] = [12, r.pick([6, 8, 9])];
    const g = gcd(p * m, q * n);
    const [s, t] = [(p * m) / g, (q * n) / g];
    const u = r.int(2, 12) * 100;
    return s + t <= 25 && { q: `${x} starts a business with Rs. ${show(p)}. ${y} joins ${12 - n} months later with Rs. ${show(q)}. The profit after one year is Rs. ${show(u * (s + t))}. What is ${x}'s share?`, calc: `${u * (s + t)}*${p}*12/(${p}*12+${q}*${n})`, ...num(r, u * s, { ...rs, slips: [u * t, (u * (s + t) * p) / (p + q)] }),
        e: [`Shares depend on money x time: ${show(p)} x 12 : ${show(q)} x ${n} = ${s}:${t}.`, `${x}'s share = ${show(u * (s + t))} x ${s}/${s + t} = Rs. ${show(u * s)}.`] };
});

// ------------------------------------------ Permutations and Combinations
T = "Permutations and Combinations";
add(T, E, CON, (r) => {
    const w = r.pick(["CODE", "BYTE", "DISK", "MOUSE", "CLOUD", "LOGIC", "PRINT", "SERUM", "GRAPH", "STACK", "QUICK"]);
    return new Set(w).size === w.length && { q: `In how many ways can the letters of the word ${w} be arranged?`, calc: `${w.length}!`, ...num(r, fact(w.length), { slips: [fact(w.length - 1), w.length ** 2] }), e: [`${w} has ${w.length} different letters.`, `They can be arranged in ${w.length}! = ${fact(w.length)} ways.`] };
});
add(T, E, WORD, (r) => {
    const [n, k] = [r.int(5, 10), r.int(2, 3)];
    return { q: `In how many ways can a team of ${k} be chosen from ${n} students?`, calc: `${n}!/(${k}!*(${n}-${k})!)`, ...num(r, nCr(n, k), { slips: [fact(n) / fact(n - k), n * k] }), e: ["The order of choosing doesn't matter, so use combinations.", `${n}C${k} = ${n}! / (${k}! x ${n - k}!) = ${nCr(n, k)}.`] };
});
add(T, E, WORD, (r) => {
    const [n, k] = [r.int(5, 10), r.int(2, 3)];
    const v = fact(n) / fact(n - k);
    return { q: `${n} runners take part in a race. In how many ways can the first ${k} positions be filled, with no ties?`, calc: `${n}!/(${n}-${k})!`, ...num(r, v, { slips: [nCr(n, k), n ** k] }), e: ["The order matters here, so use permutations.", `${n}P${k} = ${Array.from({ length: k }, (_, i) => n - i).join(" x ")} = ${v}.`] };
});
add(T, M, CON, (r) => {
    const [w, rep] = r.pick([["LETTER", [2, 2]], ["BANANA", [3, 2]], ["APPLE", [2]], ["COFFEE", [2, 2]], ["INDIA", [2]], ["SUCCESS", [3, 2]], ["ADDRESS", [2, 2]], ["PEPPER", [3, 2]], ["LEVEL", [2, 2]], ["ERROR", [3]]]);
    const v = fact(w.length) / rep.reduce((p, x) => p * fact(x), 1);
    return { q: `How many different arrangements can be made from the letters of the word ${w}?`, calc: `${w.length}!/(${rep.map((x) => `${x}!`).join("*")})`, ...num(r, v, { slips: [fact(w.length), v / 2, v * 2] }), e: [`${w} has ${w.length} letters, and some letters repeat ${rep.join(" and ")} times.`, `Divide by the repeats: ${w.length}! / (${rep.map((x) => `${x}!`).join(" x ")}) = ${show(v)}.`] };
});
add(T, M, CUT, (r) => {
    const n = r.int(8, 30);
    return { q: `At a meeting, ${n} people each shake hands once with everyone else. How many handshakes take place?`, calc: `${n}*(${n}-1)/2`, ...num(r, nCr2(n), { slips: [n * (n - 1), n * 2] }), e: ["Each handshake is a pair of people, so count pairs.", `${n}C2 = ${n} x ${n - 1} / 2 = ${nCr2(n)}.`] };
});
add(T, M, WORD, (r) => {
    const [m, w, a, b] = [r.int(4, 7), r.int(3, 6), r.int(2, 3), r.int(1, 2)];
    const v = nCr(m, a) * nCr(w, b);
    return { q: `A committee of ${a} men and ${b} ${b === 1 ? "woman" : "women"} is to be formed from ${m} men and ${w} women. In how many ways can this be done?`, calc: `${m}!/(${a}!*${m - a}!)*${w}!/(${b}!*${w - b}!)`, ...num(r, v, { slips: [nCr(m, a) + nCr(w, b), nCr(m + w, a + b)] }), e: [`Men: ${m}C${a} = ${nCr(m, a)} ways. Women: ${w}C${b} = ${nCr(w, b)} ways.`, `Both choices are made together, so multiply: ${nCr(m, a)} x ${nCr(w, b)} = ${v}.`] };
});
add(T, H, CON, (r) => {
    const n = r.int(5, 8);
    return { q: `In how many ways can ${n} people be seated around a round table?`, calc: `(${n}-1)!`, ...num(r, fact(n - 1), { slips: [fact(n), fact(n - 1) / 2] }), e: ["Turning a round table doesn't make a new arrangement, so fix one person first.", `The other ${n - 1} people can sit in ${n - 1}! = ${show(fact(n - 1))} ways.`] };
});
add(T, H, CON, (r) => {
    const [w, v, c] = r.pick([["ORANGE", 3, 3], ["TRIANGLE", 3, 5], ["MACHINE", 3, 4], ["COMPUTER", 3, 5], ["VIOLET", 3, 3], ["DAUGHTER", 3, 5]]);
    const real = [...w].filter((x) => "AEIOU".includes(x)).length;
    if (real !== v || new Set(w).size !== w.length || v + c !== w.length) return null;
    const ans = fact(c + 1) * fact(v);
    return { q: `In how many ways can the letters of the word ${w} be arranged so that all the vowels stay together?`, calc: `(${c}+1)!*${v}!`, ...num(r, ans, { slips: [fact(w.length), fact(c + 1)] }), e: [`Treat the ${v} vowels as one block. With ${c} consonants that makes ${c + 1} items: ${c + 1}! = ${show(fact(c + 1))} ways.`, `The vowels can be arranged inside the block in ${v}! = ${fact(v)} ways.`, `Total = ${show(fact(c + 1))} x ${fact(v)} = ${show(ans)}.`] };
});
add(T, H, WORD, (r) => {
    const [m, w, k] = [r.int(4, 7), r.int(3, 5), 3];
    const v = nCr(m + w, k) - nCr(m, k);
    return { q: `A committee of ${k} is to be chosen from ${m} men and ${w} women. In how many ways can it include at least one woman?`, calc: `${m + w}!/(3!*${m + w - 3}!)-${m}!/(3!*${m - 3}!)`, ...num(r, v, { slips: [nCr(m + w, k), w * nCr(m + w - 1, 2)] }), e: [`All committees: ${m + w}C3 = ${nCr(m + w, k)}.`, `Committees with only men: ${m}C3 = ${nCr(m, k)}.`, `At least one woman = ${nCr(m + w, k)} - ${nCr(m, k)} = ${v}.`] };
});
function nCr2(n) { return (n * (n - 1)) / 2; }

// ------------------------------------------------------------ Probability
T = "Probability";
add(T, E, WORD, (r) => {
    const [a, b] = [r.int(2, 9), r.int(2, 9)];
    return { q: `A bag has ${a} red balls and ${b} blue balls. One ball is picked at random. What is the probability that it is red?`, calc: `${a}/(${a}+${b})`, ...fraction(r, a, a + b, [[b, a + b], a < b ? [a, b] : [b, a]]), e: [`Total balls = ${a + b}. Red balls = ${a}.`, `Probability = ${a}/${a + b}${gcd(a, a + b) > 1 ? ` = ${frac(a, a + b)}` : ""}.`] };
});
add(T, E, CON, (r) => {
    const [text, n, which] = r.pick([["a number greater than 4", 2, "5, 6"], ["an even number", 3, "2, 4, 6"], ["a prime number", 3, "2, 3, 5"], ["a number less than 3", 2, "1, 2"], ["a multiple of 3", 2, "3, 6"], ["a number less than 6", 5, "1, 2, 3, 4, 5"], ["a perfect square", 2, "1, 4"], ["a factor of 6", 4, "1, 2, 3, 6"]]);
    return { q: `A fair six-sided die is rolled once. What is the probability of getting ${text}?`, calc: `${n}/6`, ...fraction(r, n, 6, [[1, 6], [n === 5 ? 1 : n + 1, 6]]), e: [`Favourable outcomes: ${which}, so ${n} out of 6.`, `Probability = ${n}/6${gcd(n, 6) > 1 ? ` = ${frac(n, 6)}` : ""}.`] };
});
add(T, E, CON, (r) => {
    const [text, n] = r.pick([["a king", 4], ["a heart", 13], ["a red card", 26], ["a face card (jack, queen or king)", 12], ["the ace of spades", 1], ["a black queen", 2], ["a red ace", 2]]);
    return { q: `One card is drawn at random from a pack of 52. What is the probability that it is ${text}?`, calc: `${n}/52`, ...fraction(r, n, 52, [[1, 13], [1, 4], [1, 26], [3, 13]]), e: [`There ${n === 1 ? "is 1 such card" : `are ${n} such cards`} in the pack.`, `Probability = ${n}/52${gcd(n, 52) > 1 ? ` = ${frac(n, 52)}` : ""}.`] };
});
add(T, M, CON, (r) => {
    const s = r.int(3, 11);
    const n = 6 - Math.abs(7 - s);
    return { q: `Two fair dice are rolled together. What is the probability that the total is ${s}?`, calc: `${n}/36`, ...fraction(r, n, 36, [[1, 12], [1, 6], [5, 36], [1, 9]]), e: ["Two dice give 6 x 6 = 36 equally likely results.", `${n} of them add up to ${s}.`, `Probability = ${n}/36${gcd(n, 36) > 1 ? ` = ${frac(n, 36)}` : ""}.`] };
});
add(T, M, CON, (r) => {
    const n = r.int(3, 5);
    const k = r.int(1, n - 1);
    const [a, b] = [nCr(n, k), 2 ** n];
    return { q: `A fair coin is tossed ${n} times. What is the probability of getting exactly ${k} head${k > 1 ? "s" : ""}?`, calc: `${n}!/(${k}!*${n - k}!)/2^${n}`, ...fraction(r, a, b, [[k, n], [1, b], [k, b]]), e: [`${n} tosses have 2^${n} = ${b} equally likely results.`, `Exactly ${k} head${k > 1 ? "s" : ""}: ${n}C${k} = ${a} results.`, `Probability = ${a}/${b}${gcd(a, b) > 1 ? ` = ${frac(a, b)}` : ""}.`] };
});
add(T, M, WORD, (r) => {
    const [a, b, c] = [r.int(2, 6), r.int(2, 6), r.int(2, 6)];
    const t = a + b + c;
    return { q: `A box has ${a} red, ${b} green and ${c} blue pens. One pen is taken at random. What is the probability that it is not green?`, calc: `1-${b}/${t}`, ...fraction(r, a + c, t, [[b, t], [a, t], [c, t]]), e: [`Total pens = ${t}. Pens that aren't green = ${a} + ${c} = ${a + c}.`, `Probability = ${a + c}/${t}${gcd(a + c, t) > 1 ? ` = ${frac(a + c, t)}` : ""}.`] };
});
add(T, H, WORD, (r) => {
    const [a, b] = [r.int(3, 7), r.int(2, 7)];
    const t = a + b;
    const [x, y] = [a * (a - 1), t * (t - 1)];
    return { q: `A bag has ${a} white and ${b} black balls. Two balls are drawn one after the other without putting the first back. What is the probability that both are white?`, calc: `${a}/${t}*(${a}-1)/(${t}-1)`, ...fraction(r, x, y, [[a * a, t * t], [a - 1, t - 1], [a, t]]), e: [`First white: ${a}/${t}.`, `Then ${a - 1} white balls are left out of ${t - 1}: ${a - 1}/${t - 1}.`, `Both white = ${a}/${t} x ${a - 1}/${t - 1} = ${frac(x, y)}.`] };
});
add(T, H, WORD, (r) => {
    const [a, b] = [r.int(2, 5), r.int(2, 6)];
    const [x, y] = r.names(2);
    const [n, d] = [a * b - (a - 1) * (b - 1), a * b];
    return a !== b && { q: `The probability that ${x} solves a problem is 1/${a}, and that ${y} solves it is 1/${b}. They try independently. What is the probability that the problem is solved?`, calc: `1-(1-1/${a})*(1-1/${b})`, ...fraction(r, n, d, [[1, d], [d - n, d], [2, a + b]]), e: ["The problem is solved if at least one of them solves it.", `Neither solves it: ${a - 1}/${a} x ${b - 1}/${b} = ${frac(d - n, d)}.`, `Solved = 1 - ${frac(d - n, d)} = ${frac(n, d)}.`] };
});
add(T, H, CON, (r) => {
    const [text, n, why] = r.pick([["a king or a heart", 16, "4 kings + 13 hearts - 1 king of hearts"], ["a queen or a red card", 28, "4 queens + 26 red cards - 2 red queens"], ["a spade or a face card", 22, "13 spades + 12 face cards - 3 spade face cards"], ["an ace or a black card", 28, "4 aces + 26 black cards - 2 black aces"]]);
    return { q: `One card is drawn from a pack of 52. What is the probability of getting ${text}?`, calc: `${n}/52`, ...fraction(r, n, 52, [[n + 1, 52], [n + 2, 52], [n - 3, 52]]), e: ["Some cards belong to both groups and must be counted only once.", `${why} = ${n} cards.`, `Probability = ${n}/52 = ${frac(n, 52)}.`] };
});

module.exports = list;
