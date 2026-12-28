// Logical reasoning questions. Arrangements, rankings and syllogisms are solved
// by trying every possibility in code, so each one has exactly one answer.

const list = [];
const add = (topic, difficulty, type, make) => list.push({ topic, difficulty, type, make });
const [E, M, H] = ["Easy", "Medium", "Hard"];
const [CON, WORD, CUT, DATA] = ["Conceptual", "Word problems", "Shortcut-based", "Data interpretation"];

function near(r, value, slips = [], step = 1) {
    const wrong = [];
    for (const item of [...slips, ...r.shuffle([value - 2 * step, value - step, value + step, value + 2 * step, value + 3 * step])]) {
        if (Number.isInteger(item) && item > 0 && item !== value && !wrong.includes(item)) wrong.push(item);
    }
    return { a: String(value), w: wrong.slice(0, 3).map(String) };
}
function permutations(items) {
    if (items.length <= 1) return [items];
    return items.flatMap((item, i) => permutations([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [item, ...rest]));
}

// ---------------------------------------------------------- Number Series
let T = "Number Series";
const series = (terms) => `What comes next in the series: ${terms.join(", ")}, ?`;
add(T, E, CUT, (r) => {
    const [a, d] = [r.int(2, 30), r.int(3, 14)];
    const t = [0, 1, 2, 3, 4].map((i) => a + i * d);
    return { q: series(t), calc: `${t[4]}+${d}`, ...near(r, t[4] + d, [t[4] + d + 1], 2), e: [`Each term is ${d} more than the one before.`, `${t[4]} + ${d} = ${t[4] + d}.`] };
});
add(T, E, CUT, (r) => {
    const [a, k] = [r.int(2, 6), r.int(2, 4)];
    const t = [0, 1, 2, 3].map((i) => a * k ** i);
    return { q: series(t), calc: `${t[3]}*${k}`, ...near(r, t[3] * k, [t[3] + k, t[3] + t[2]], k), e: [`Each term is ${k} times the one before.`, `${t[3]} x ${k} = ${t[3] * k}.`] };
});
add(T, E, CON, (r) => {
    const s = r.int(2, 12);
    const t = [0, 1, 2, 3, 4].map((i) => (s + i) ** 2);
    return { q: series(t), calc: `${s + 5}^2`, ...near(r, (s + 5) ** 2, [(s + 5) ** 2 - 1], 3), e: [`These are the squares of ${s}, ${s + 1}, ${s + 2}, ${s + 3} and ${s + 4}.`, `Next: ${s + 5} x ${s + 5} = ${(s + 5) ** 2}.`] };
});
add(T, M, CUT, (r) => {
    const [a, d, k] = [r.int(2, 20), r.int(2, 6), r.int(2, 4)];
    const t = [a];
    for (let i = 0; i < 4; i += 1) t.push(t[i] + d + i * k);
    const v = t[4] + d + 4 * k;
    return { q: series(t), calc: `${t[4]}+${d + 4 * k}`, ...near(r, v, [v - k], 2), e: [`The differences are ${[0, 1, 2, 3].map((i) => d + i * k).join(", ")}: they grow by ${k} each time.`, `The next difference is ${d + 4 * k}, so ${t[4]} + ${d + 4 * k} = ${v}.`] };
});
add(T, M, CUT, (r) => {
    const [a, k, c] = [r.int(1, 6), r.int(2, 3), r.int(1, 5)];
    const t = [a];
    for (let i = 0; i < 4; i += 1) t.push(t[i] * k + c);
    const v = t[4] * k + c;
    return { q: series(t), calc: `${t[4]}*${k}+${c}`, ...near(r, v, [t[4] * k, v + c], 2), e: [`Rule: multiply by ${k}, then add ${c}. For example ${t[0]} x ${k} + ${c} = ${t[1]}.`, `${t[4]} x ${k} + ${c} = ${v}.`] };
});
add(T, M, CON, (r) => {
    const [a, b] = [r.int(1, 7), r.int(2, 9)];
    const t = [a, b];
    for (let i = 0; i < 4; i += 1) t.push(t[i] + t[i + 1]);
    const v = t[4] + t[5];
    return { q: series(t), calc: `${t[4]}+${t[5]}`, ...near(r, v, [t[5] * 2], 2), e: ["From the third term on, each term is the sum of the two before it.", `${t[4]} + ${t[5]} = ${v}.`] };
});
add(T, H, CUT, (r) => {
    const [a, b, d, k] = [r.int(3, 20), r.int(40, 70), r.int(3, 8), r.int(3, 8)];
    const t = [a, b, a + d, b - k, a + 2 * d, b - 2 * k];
    const v = a + 3 * d;
    return { q: series(t), calc: `${a + 2 * d}+${d}`, ...near(r, v, [b - 3 * k], 2), e: [`Two series are mixed. Odd places: ${a}, ${a + d}, ${a + 2 * d} (add ${d}). Even places: ${b}, ${b - k}, ${b - 2 * k} (subtract ${k}).`, `The next term is in an odd place: ${a + 2 * d} + ${d} = ${v}.`] };
});
add(T, H, CON, (r) => {
    const [s, c] = [r.int(1, 5), r.pick([-1, 1, 2, -2])];
    const t = [0, 1, 2, 3, 4].map((i) => (s + i) ** 3 + c);
    const v = (s + 5) ** 3 + c;
    return t[0] >= 0 && { q: series(t), calc: `${s + 5}^3${c < 0 ? "-" : "+"}${Math.abs(c)}`, ...near(r, v, [(s + 5) ** 3], 5), e: [`Each term is a cube ${c < 0 ? "minus" : "plus"} ${Math.abs(c)}: ${s}^3, ${s + 1}^3, ${s + 2}^3 and so on.`, `${s + 5}^3 = ${(s + 5) ** 3}, so the next term is ${v}.`] };
});
add(T, H, CUT, (r) => {
    const a = r.int(2, 9);
    const t = [a];
    for (let i = 1; i <= 4; i += 1) t.push(t[i - 1] * i + i);
    const v = t[4] * 5 + 5;
    return { q: series(t), calc: `${t[4]}*5+5`, ...near(r, v, [t[4] * 5, t[4] * 4 + 4], 5), e: ["Rule: multiply by 1 and add 1, multiply by 2 and add 2, multiply by 3 and add 3, and so on.", `${t[4]} x 5 + 5 = ${v}.`] };
});

// -------------------------------------------------------- Coding-Decoding
T = "Coding-Decoding";
const WORDS = ["TRAIN", "PLANT", "BRICK", "CHAIR", "SMILE", "WATER", "HOUSE", "LIGHT", "STONE", "PAPER", "TIGER", "MANGO", "RIVER", "CLOCK", "TABLE", "BREAD", "SOUND", "GRAPE"];
const shift = (word, by) => [...word].map((c, i) => String.fromCharCode(((c.charCodeAt(0) - 65 + (typeof by === "function" ? by(i) : by) + 52) % 26) + 65)).join("");
const mirror = (word) => [...word].map((c) => String.fromCharCode(155 - c.charCodeAt(0))).join("");
const flip = (word) => [...word].reverse().join("");
const letterSum = (word) => [...word].reduce((s, c) => s + c.charCodeAt(0) - 64, 0);
function code(r, encode, fakes, explain) {
    const [w, x] = r.shuffle(WORDS);
    const answer = encode(x);
    const wrong = [...new Set(fakes.map((fake) => fake(x)))].filter((item) => item !== answer).slice(0, 3);
    return { q: `In a certain code, ${w} is written as ${encode(w)}. How is ${x} written in that code?`, calc: "", a: answer, w: wrong, e: explain(w, x, answer) };
}
for (const [level, lo, hi] of [[E, 1, 3], [M, -4, -2]]) {
    add(T, level, CON, (r) => {
        const k = r.int(lo, hi);
        const words = `${Math.abs(k)} place${Math.abs(k) > 1 ? "s" : ""} ${k > 0 ? "forward" : "back"} in the alphabet`;
        return code(r, (x) => shift(x, k), [(x) => shift(x, k + 1), (x) => shift(x, -k), (x) => flip(shift(x, k)), (x) => shift(x, k - 1)], (w, x, a) => [`Compare ${w} with ${shift(w, k)}: each letter moves ${words}.`, `Doing the same to ${x} gives ${a}.`]);
    });
}
add(T, E, CON, (r) => code(r, flip, [(x) => flip(x).slice(1) + flip(x)[0], (x) => x.slice(1) + x[0], (x) => shift(flip(x), 1), (x) => x[4] + x.slice(1, 4) + x[0]], (w, x, a) => [`${flip(w)} is ${w} written backwards.`, `${x} written backwards is ${a}.`]));
add(T, E, CUT, (r) => {
    const x = r.pick(["CAB", "BED", "FACE", "DOG", "ACE", "BAG", "HEN", "JAM", "KEY", "MAP", "PEN", "SUN"]);
    return { q: `If A = 1, B = 2, C = 3 and so on up to Z = 26, what is the sum of the letters in the word ${x}?`, calc: [...x].map((c) => c.charCodeAt(0) - 64).join("+"), ...near(r, letterSum(x), [], 2), e: [`${[...x].map((c) => `${c} = ${c.charCodeAt(0) - 64}`).join(", ")}.`, `Sum = ${[...x].map((c) => c.charCodeAt(0) - 64).join(" + ")} = ${letterSum(x)}.`] };
});
add(T, M, CON, (r) => code(r, mirror, [(x) => flip(mirror(x)), (x) => shift(mirror(x), 1), (x) => shift(mirror(x), -1)], (w, x, a) => ["Each letter is replaced by the letter in the same place from the other end of the alphabet: A becomes Z, B becomes Y and so on.", `${x} becomes ${a}.`]));
add(T, M, CON, (r) => code(r, (x) => shift(x, (i) => (i % 2 ? -1 : 1)), [(x) => shift(x, (i) => (i % 2 ? 1 : -1)), (x) => shift(x, 1), (x) => shift(x, -1)], (w, x, a) => ["Letters in odd places (1st, 3rd, 5th) move one place forward. Letters in even places move one place back.", `${x} becomes ${a}.`]));
add(T, H, CON, (r) => code(r, (x) => shift(x, (i) => i + 1), [(x) => shift(x, (i) => i), (x) => shift(x, (i) => 5 - i), (x) => shift(x, 1), (x) => shift(x, (i) => i + 2)], (w, x, a) => ["The 1st letter moves 1 place forward, the 2nd moves 2, the 3rd moves 3 and so on.", `${x} becomes ${a}.`]));
add(T, H, CON, (r) => {
    const k = r.int(1, 3);
    return code(r, (x) => shift(flip(x), k), [(x) => shift(x, k), (x) => flip(x), (x) => shift(flip(x), k + 1), (x) => shift(flip(x), -k)], (w, x, a) => [`First write the word backwards: ${w} becomes ${flip(w)}.`, `Then move each letter ${k} place${k > 1 ? "s" : ""} forward: ${shift(flip(w), k)}.`, `${x} becomes ${flip(x)}, then ${a}.`]);
});
add(T, H, CUT, (r) => {
    const k = r.int(2, 4);
    const [w, x] = r.shuffle(["CAT", "DOG", "PEN", "BUS", "MAP", "SKY", "CUP", "FAN", "HAT", "INK"]);
    return { q: `If ${w} is coded as ${letterSum(w) * k}, using A = 1, B = 2 ... Z = 26, what is the code for ${x}?`, calc: `(${[...x].map((c) => c.charCodeAt(0) - 64).join("+")})*${k}`, ...near(r, letterSum(x) * k, [letterSum(x)], k), e: [`The letters of ${w} add up to ${letterSum(w)}, and ${letterSum(w)} x ${k} = ${letterSum(w) * k}.`, `The letters of ${x} add up to ${letterSum(x)}.`, `${letterSum(x)} x ${k} = ${letterSum(x) * k}.`] };
});

// -------------------------------------------------------- Blood Relations
// A small family is built from marriages and children, and the relation is
// looked up from the tree instead of being typed in.
T = "Blood Relations";
const kin = (sex, male, female) => (sex === "m" ? male : female);
const ALL_KIN = ["Father", "Mother", "Son", "Daughter", "Brother", "Sister", "Uncle", "Aunt", "Nephew", "Niece", "Cousin", "Grandfather", "Grandmother", "Grandson", "Granddaughter", "Father-in-law", "Mother-in-law", "Brother-in-law", "Sister-in-law"];
function relation(difficulty, make) {
    add(T, difficulty, WORD, (rr) => {
        const sex = () => rr.pick(["m", "f"]);
        const person = (s) => rr.name(s);
        const { q, a, e } = make(rr, sex, person);
        const opposite = { Father: "Mother", Mother: "Father", Son: "Daughter", Daughter: "Son", Brother: "Sister", Sister: "Brother", Uncle: "Aunt", Aunt: "Uncle", Nephew: "Niece", Niece: "Nephew", Grandfather: "Grandmother", Grandmother: "Grandfather", Grandson: "Granddaughter", Granddaughter: "Grandson", "Father-in-law": "Mother-in-law", "Mother-in-law": "Father-in-law", "Brother-in-law": "Sister-in-law", "Sister-in-law": "Brother-in-law" }[a];
        const others = rr.shuffle(ALL_KIN.filter((x) => x !== a && x !== opposite)).slice(0, opposite ? 2 : 3);
        return { q, a, w: opposite ? [opposite, ...others] : others, calc: "", e };
    });
}
relation(E, (r, sex, person) => {
    const [s, t] = [sex(), sex()];
    const [a, b, c] = [person(s), person(t), person(sex())];
    return { q: `${a} is the ${kin(s, "father", "mother")} of ${b}. ${b} is the ${kin(t, "father", "mother")} of ${c}. How is ${a} related to ${c}?`, a: kin(s, "Grandfather", "Grandmother"), e: [`${b} is ${c}'s parent and ${a} is ${b}'s parent.`, `A parent's ${kin(s, "father is a grandfather", "mother is a grandmother")}.`] };
});
relation(E, (r, sex, person) => {
    const [s, t] = [sex(), sex()];
    const [a, b, c] = [person(s), person(t), person(sex())];
    return { q: `${a} is the ${kin(s, "brother", "sister")} of ${b}. ${b} is the ${kin(t, "father", "mother")} of ${c}. How is ${a} related to ${c}?`, a: kin(s, "Uncle", "Aunt"), e: [`${b} is ${c}'s parent, and ${a} is ${b}'s ${kin(s, "brother", "sister")}.`, `A parent's ${kin(s, "brother is an uncle", "sister is an aunt")}.`] };
});
relation(E, (r, sex, person) => {
    const [s, t] = [sex(), sex()];
    const [a, b, c] = [person(s), person(t), person(sex())];
    return { q: `${a} is the ${kin(s, "son", "daughter")} of ${b}. ${b} is the ${kin(t, "brother", "sister")} of ${c}. How is ${a} related to ${c}?`, a: kin(s, "Nephew", "Niece"), e: [`${b} and ${c} are brother or sister, and ${a} is ${b}'s child.`, `A brother's or sister's ${kin(s, "son is a nephew", "daughter is a niece")}.`] };
});
relation(M, (r, sex, person) => {
    const s = sex();
    const [a, b, c, d] = [person(s), person("m"), person("f"), person(sex())];
    return { q: `${b} and ${c} are a married couple. ${a} is the ${kin(s, "father", "mother")} of ${c}. ${d} is the child of ${b} and ${c}. How is ${a} related to ${b}?`, a: kin(s, "Father-in-law", "Mother-in-law"), e: [`${c} is ${b}'s wife, and ${a} is ${c}'s ${kin(s, "father", "mother")}.`, `A wife's ${kin(s, "father is a father-in-law", "mother is a mother-in-law")}.`] };
});
relation(M, (r, sex, person) => {
    const [a, b, c, d] = [person(sex()), person(sex()), person("m"), person("f")];
    return { q: `${c} and ${d} are brother and sister. ${a} is the child of ${c}, and ${b} is the child of ${d}. How is ${a} related to ${b}?`, a: "Cousin", e: [`${a}'s father and ${b}'s mother are brother and sister.`, "Children of brothers and sisters are cousins."] };
});
relation(M, (r, sex, person) => {
    const s = sex();
    return { q: `Pointing to a ${kin(s, "man", "woman")}, ${person("f")} said, "${kin(s, "He", "She")} is the ${kin(s, "son", "daughter")} of my father's father's only son." How is the ${kin(s, "man", "woman")} related to the speaker?`, a: kin(s, "Brother", "Sister"), e: ["The speaker's father's father has only one son, and that is the speaker's own father.", `The father's ${kin(s, "son is the speaker's brother", "daughter, who isn't the speaker, is the speaker's sister")}.`] };
});
relation(H, (r, sex, person) => {
    const [s, t] = [sex(), sex()];
    const [a, b, c, d, f] = [person(s), person(t), person("m"), person("f"), person(sex())];
    return { q: `${c} is married to ${d}. ${b} is ${c}'s ${kin(t, "brother", "sister")}. ${a} is the ${kin(s, "son", "daughter")} of ${d} and ${c}. ${f} is the child of ${b}. How is ${b} related to ${a}?`, a: kin(t, "Uncle", "Aunt"), e: [`${a} is the child of ${c}.`, `${b} is ${c}'s ${kin(t, "brother", "sister")}, so ${b} is ${a}'s ${kin(t, "uncle", "aunt")}.`, `${f} is extra information and isn't needed.`] };
});
relation(H, (r, sex, person) => {
    const [s, t] = [sex(), sex()];
    const [a, b, c, d] = [person(s), person("m"), person("f"), person(t)];
    return { q: `${b} is the husband of ${c}. ${d} is the ${kin(t, "son", "daughter")} of ${b}. ${a} is the ${kin(s, "son", "daughter")} of ${d}. How is ${a} related to ${c}, who is ${d}'s mother?`, a: kin(s, "Grandson", "Granddaughter"), e: [`${c} is ${d}'s mother.`, `${a} is ${d}'s ${kin(s, "son", "daughter")}, so ${a} is ${c}'s ${kin(s, "grandson", "granddaughter")}.`] };
});
relation(H, (r, sex, person) => {
    const s = sex();
    const [a, b, c] = [person(s), person("m"), person("f")];
    return { q: `${b} is married to ${c}. ${a} is the ${kin(s, "brother", "sister")} of ${c}. ${c}'s father has two children. How is ${a} related to ${b}?`, a: kin(s, "Brother-in-law", "Sister-in-law"), e: [`${c} is ${b}'s wife.`, `A wife's ${kin(s, "brother is a brother-in-law", "sister is a sister-in-law")}.`] };
});

// ----------------------------------------------------- Seating Arrangement
// Clues are added until only one of all possible orders fits them.
T = "Seating Arrangement";
const PLACE = ["first", "second", "third", "fourth", "fifth", "sixth"];
function seating(r, size) {
    const people = r.names(size);
    const order = r.shuffle(people);
    const at = (row, x) => row.indexOf(x);
    const clues = [];
    for (const [i, x] of order.entries()) {
        for (const y of order) {
            if (x === y) continue;
            const gap = at(order, y) - i;
            if (gap === 1) clues.push([`${x} sits immediately to the left of ${y}.`, (row) => at(row, y) - at(row, x) === 1]);
            if (gap > 1) clues.push([`${x} sits somewhere to the left of ${y}.`, (row) => at(row, x) < at(row, y)]);
            if (gap === 2) clues.push([`Exactly one person sits between ${x} and ${y}.`, (row) => Math.abs(at(row, x) - at(row, y)) === 2]);
        }
        if (i !== 0 && i !== size - 1) clues.push([`${x} doesn't sit at either end.`, (row) => at(row, x) !== 0 && at(row, x) !== size - 1]);
        else clues.push([`${x} sits at one of the ends.`, (row) => at(row, x) === 0 || at(row, x) === size - 1]);
    }
    let left = permutations(people);
    const used = [];
    for (const [text, fits] of r.shuffle(clues)) {
        const next = left.filter(fits);
        if (next.length < left.length) { used.push(text); left = next; }
        if (left.length === 1) break;
    }
    return left.length === 1 && used.length <= size + 1 ? { people, order: left[0], used } : null;
}
for (const [level, size] of [[E, 4], [M, 5], [H, 6]]) {
    add(T, level, DATA, (r) => {
        const set = seating(r, size);
        if (!set) return null;
        const spot = r.int(0, size - 1);
        const a = set.order[spot];
        return { q: `${size === 4 ? "Four" : size === 5 ? "Five" : "Six"} friends - ${set.people.join(", ")} - sit in a row facing north. ${set.used.join(" ")} Who sits ${PLACE[spot]} from the left?`, calc: "", a, w: r.shuffle(set.people.filter((x) => x !== a)).slice(0, 3), e: ["Place the clues with fixed positions or neighbours first, then the others.", `The only order that fits every clue, from left to right, is: ${set.order.join(", ")}.`, `${a} is ${PLACE[spot]} from the left.`] };
    });
    if (size > 4) add(T, level, DATA, (r) => {
        const set = seating(r, size);
        if (!set) return null;
        const i = r.int(0, size - 2);
        const [x, a] = [set.order[i], set.order[i + 1]];
        return !set.used.includes(`${x} sits immediately to the left of ${a}.`) && { q: `${set.people.join(", ")} sit in a row facing north. ${set.used.join(" ")} Who sits immediately to the right of ${x}?`, calc: "", a, w: r.shuffle(set.people.filter((p) => p !== a && p !== x)).slice(0, 3), e: ["Try the possible positions one clue at a time and cross out the ones that break a clue.", `The only order that fits, from left to right, is: ${set.order.join(", ")}.`, `${a} is immediately to the right of ${x}.`] };
    });
}

// -------------------------------------------------------------- Syllogisms
// Every way three groups can overlap is tried (8 regions, each empty or not).
// A conclusion follows only if it is true in every case that fits the statements.
T = "Syllogisms";
const inA = (region) => region & 1;
const inB = (region) => region & 2;
const inC = (region) => region & 4;
const IN = [inA, inB, inC];
const WORLDS = [];
for (let mask = 1; mask < 256; mask += 1) {
    const regions = [0, 1, 2, 3, 4, 5, 6, 7].filter((region) => mask & (1 << region));
    if (IN.every((has) => regions.some(has))) WORLDS.push(regions);
}
const HOLDS = {
    all: (w, x, y) => w.every((g) => !IN[x](g) || IN[y](g)),
    some: (w, x, y) => w.some((g) => IN[x](g) && IN[y](g)),
    no: (w, x, y) => !w.some((g) => IN[x](g) && IN[y](g)),
    someNot: (w, x, y) => w.some((g) => IN[x](g) && !IN[y](g)),
};
const SAY = { all: (x, y) => `All ${x} are ${y}.`, some: (x, y) => `Some ${x} are ${y}.`, no: (x, y) => `No ${x} are ${y}.`, someNot: (x, y) => `Some ${x} are not ${y}.` };
const GROUPS = [["pens", "books", "bags"], ["dogs", "cats", "birds"], ["engineers", "singers", "runners"], ["roses", "flowers", "plants"], ["cars", "buses", "trains"], ["doctors", "teachers", "writers"], ["chairs", "tables", "desks"], ["rivers", "lakes", "seas"], ["phones", "laptops", "cameras"], ["managers", "clerks", "artists"]];
function syllogism(level, statements, pool, wanted) {
    add(T, level, CON, (r) => {
        const names = r.shuffle(r.pick(GROUPS));
        const worlds = WORLDS.filter((w) => statements.every(([kind, x, y]) => HOLDS[kind](w, x, y)));
        const follows = ([kind, x, y]) => worlds.every((w) => HOLDS[kind](w, x, y));
        const [one, two] = r.shuffle(pool);
        const [f1, f2] = [follows(one), follows(two)];
        // "Either I or II" questions are left out: the options below have no place for them.
        if (!f1 && !f2 && worlds.every((w) => HOLDS[one[0]](w, one[1], one[2]) || HOLDS[two[0]](w, two[1], two[2]))) return null;
        if (wanted !== undefined && f1 + f2 !== r.pick(wanted)) return null;
        const text = ([kind, x, y]) => SAY[kind](names[x], names[y]);
        const answers = ["Only conclusion I follows", "Only conclusion II follows", "Both conclusions follow", "Neither conclusion follows"];
        const a = answers[f1 && f2 ? 2 : f1 ? 0 : f2 ? 1 : 3];
        const why = (c, ok, n) => `Conclusion ${n} ("${text(c).slice(0, -1)}") ${ok ? "is true in every diagram that fits the statements, so it follows" : "is false in at least one diagram that fits the statements, so it doesn't follow"}.`;
        return { q: `Statements: ${statements.map(text).join(" ")}\nConclusions: I. ${text(one)} II. ${text(two)}\nTaking the statements as true, which conclusion follows?`, calc: "", a, w: answers.filter((x) => x !== a), e: ["Draw circles for the three groups in every way the statements allow.", why(one, f1, "I"), why(two, f2, "II")] };
    });
}
const [a, b, c] = [0, 1, 2];
syllogism(E, [["all", a, b], ["all", b, c]], [["all", a, c], ["some", c, a], ["all", c, a], ["no", a, c], ["some", b, a], ["all", b, a]]);
syllogism(E, [["all", a, b], ["no", b, c]], [["no", a, c], ["some", a, c], ["some", b, a], ["all", c, a], ["no", c, a]]);
syllogism(M, [["some", a, b], ["all", b, c]], [["some", a, c], ["all", a, c], ["some", c, b], ["no", a, c], ["all", c, b], ["some", c, a]]);
syllogism(M, [["some", a, b], ["no", b, c]], [["someNot", a, c], ["no", a, c], ["some", a, c], ["no", c, b], ["some", b, a]]);
syllogism(H, [["all", a, b], ["some", b, c]], [["some", a, c], ["some", c, b], ["all", a, c], ["some", b, a], ["no", b, c]]);
syllogism(H, [["no", a, b], ["all", c, b]], [["no", a, c], ["some", b, c], ["all", b, c], ["someNot", b, a], ["some", c, a], ["no", c, a]]);
syllogism(H, [["some", a, b], ["some", b, c]], [["some", a, c], ["some", b, a], ["all", a, c], ["some", c, b], ["all", b, a]]);

// ------------------------------------------------------- Logical Reasoning
T = "Logical Reasoning";
add(T, E, CUT, (r) => {
    const [x, y] = [r.int(5, 25), r.int(5, 25)];
    const who = r.name("f");
    return { q: `In a row of students, ${who} is ${x}${ord(x)} from the left end and ${y}${ord(y)} from the right end. How many students are in the row?`, calc: `${x}+${y}-1`, ...near(r, x + y - 1, [x + y, x + y - 2]), e: [`${who} is counted from both ends, so subtract 1.`, `${x} + ${y} - 1 = ${x + y - 1}.`] };
});
add(T, E, CON, (r) => {
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const [d, n] = [r.int(0, 6), r.int(10, 99)];
    const a = days[(d + n) % 7];
    return { q: `If today is ${days[d]}, what day of the week will it be after ${n} days?`, calc: "", a, w: r.shuffle(days.filter((x) => x !== a)).slice(0, 3), e: [`Days repeat every 7 days. ${n} = 7 x ${Math.floor(n / 7)} + ${n % 7}.`, `So move ${n % 7} day${n % 7 === 1 ? "" : "s"} on from ${days[d]}: ${a}.`] };
});
add(T, E, DATA, (r) => ranking(r, 4));
add(T, M, DATA, (r) => ranking(r, 5));
add(T, M, WORD, (r) => {
    const [n, e] = r.pick([[3, 4], [6, 8], [5, 12], [8, 15], [9, 12], [12, 16], [8, 6], [12, 5], [15, 8], [4, 3]]);
    const k = r.int(2, 9);
    const who = r.name("m");
    const d = Math.hypot(n, e);
    return { q: `${who} walks ${n + k} km north, turns right and walks ${e} km, then turns right again and walks ${k} km. How far is he from the starting point in a straight line?`, calc: `sqrt((${n + k}-${k})^2+${e}^2)`, a: `${d} km`, w: [`${n + e} km`, `${n + e + 2 * k} km`, `${d + 2} km`, `${d - 1} km`].filter((x) => x !== `${d} km`).slice(0, 3), e: [`North then south: ${n + k} - ${k} = ${n} km north overall. East: ${e} km.`, `Distance = sqrt(${n}^2 + ${e}^2) = sqrt(${n * n + e * e}) = ${d} km.`] };
});
add(T, M, CUT, (r) => {
    const [h, m] = [r.int(1, 11), r.pick([0, 10, 20, 30, 40, 50])];
    const raw = Math.abs(30 * h - 5.5 * m);
    const v = Math.min(raw, 360 - raw);
    const time = `${h}:${String(m).padStart(2, "0")}`;
    return v > 0 && { q: `What is the smaller angle between the hour and minute hands of a clock at ${time}?`, calc: raw <= 180 ? (30 * h > 5.5 * m ? `30*${h}-5.5*${m}` : `5.5*${m}-30*${h}`) : 30 * h > 5.5 * m ? `360-(30*${h}-5.5*${m})` : `360-(5.5*${m}-30*${h})`, a: `${v} degrees`, w: r.shuffle([v + 10, v + 20, v + 5, v > 15 ? v - 10 : v + 15, v + 25]).slice(0, 3).map((x) => `${x} degrees`), e: ["Angle = |30 x hours - 5.5 x minutes|.", `|30 x ${h} - 5.5 x ${m}| = ${raw}${raw > 180 ? `, and 360 - ${raw} = ${v}` : ""} degrees.`, `The smaller angle is ${v} degrees.`] };
});
add(T, H, DATA, (r) => ranking(r, 6));
add(T, H, WORD, (r) => {
    const [x, y] = [r.int(8, 20), r.int(8, 20)];
    const k = r.int(3, 9);
    const [p, q] = r.names(2);
    return { q: `${p} is ${x}${ord(x)} from the left and ${q} is ${y}${ord(y)} from the right in a row. When they swap places, ${p} becomes ${x + k}${ord(x + k)} from the left. How many people are in the row?`, calc: `${x + k}+${y}-1`, ...near(r, x + k + y - 1, [x + y - 1, x + k + y]), e: [`After swapping, ${p} stands where ${q} was. That spot is ${x + k}${ord(x + k)} from the left and ${y}${ord(y)} from the right.`, `Total = ${x + k} + ${y} - 1 = ${x + k + y - 1}.`] };
});
add(T, H, CUT, (r) => {
    const [people, both, no] = [r.int(8, 20) * 10, r.int(1, 4) * 5, r.int(1, 4) * 5];
    const tea = r.int(8, 14) * 5;
    const coffee = people - no + both - tea;
    return tea > both && coffee > both && coffee < people && { q: `In a group of ${people} people, ${tea} like tea and ${coffee} like coffee. ${no} like neither. How many like both?`, calc: `${tea}+${coffee}-(${people}-${no})`, ...near(r, both, [no], 5), e: [`People who like at least one = ${people} - ${no} = ${people - no}.`, `Both = ${tea} + ${coffee} - ${people - no} = ${both}.`] };
});
function ord(n) { return n % 100 > 10 && n % 100 < 14 ? "th" : { 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th"; }
function ranking(r, size) {
    const people = r.names(size);
    const order = r.shuffle(people);
    const clues = [];
    for (let i = 0; i < size; i += 1) {
        for (let j = i + 1; j < size; j += 1) clues.push([`${order[i]} is taller than ${order[j]}.`, (row) => row.indexOf(order[i]) < row.indexOf(order[j]), j - i]);
        if (i > 0 && i < size - 1) clues.push([`Exactly ${i === 1 ? "one person is" : `${i} people are`} taller than ${order[i]}.`, (row) => row.indexOf(order[i]) === i, 1]);
    }
    let left = permutations(people);
    const used = [];
    for (const [text, fits] of r.shuffle(clues)) {
        const next = left.filter(fits);
        if (next.length < left.length) { used.push(text); left = next; }
        if (left.length === 1) break;
    }
    if (left.length !== 1 || used.length > size + 1) return null;
    const ask = r.pick([["tallest", 0], ["shortest", size - 1], ["second tallest", 1]]);
    const answer = left[0][ask[1]];
    return { q: `${size} friends compare their heights, and no two are equally tall. ${used.join(" ")} Who is the ${ask[0]}?`, calc: "", a: answer, w: r.shuffle(people.filter((x) => x !== answer)).slice(0, 3), e: ["Put the friends in order using one clue at a time.", `The only order that fits, from tallest to shortest, is: ${left[0].join(", ")}.`, `The ${ask[0]} is ${answer}.`] };
}

module.exports = { list, tools: { shift, mirror, flip, letterSum, permutations } };
