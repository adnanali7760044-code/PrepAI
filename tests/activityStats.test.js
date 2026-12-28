const test = require("node:test");
const assert = require("node:assert/strict");
const { monthlyCounts, dailyCounts } = require("../utils/activityStats.js");

const now = new Date(2026, 11, 15, 12, 0, 0); // 15 Dec 2026

test("monthlyCounts returns the last six months, oldest first", () => {
    const result = monthlyCounts([], 6, now);
    assert.deepEqual(
        result.map((item) => item.key),
        ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"]
    );
    assert.ok(result.every((item) => item.count === 0));
});

test("monthlyCounts counts dates into the right month and ignores old or invalid ones", () => {
    const result = monthlyCounts(
        [
            new Date(2026, 11, 1),
            new Date(2026, 11, 14, 23, 59),
            "2026-11-20T10:00:00",
            new Date(2026, 5, 30), // June: outside the window
            "not a date",
            null,
        ],
        6,
        now
    );
    const byKey = Object.fromEntries(result.map((item) => [item.key, item.count]));
    assert.equal(byKey["2026-12"], 2);
    assert.equal(byKey["2026-11"], 1);
    assert.equal(result.reduce((sum, item) => sum + item.count, 0), 3);
});

test("dailyCounts covers the last seven days including today", () => {
    const result = dailyCounts(
        [new Date(2026, 11, 15, 9), new Date(2026, 11, 15, 18), new Date(2026, 11, 9, 8), new Date(2026, 11, 8, 8)],
        7,
        now
    );
    assert.equal(result.length, 7);
    assert.equal(result[0].key, "2026-12-09");
    assert.equal(result[6].key, "2026-12-15");
    assert.equal(result[6].count, 2);
    assert.equal(result[0].count, 1);
    assert.equal(result.reduce((sum, item) => sum + item.count, 0), 3);
});

test("monthlyCounts handles year boundaries", () => {
    const january = new Date(2027, 0, 10);
    const result = monthlyCounts([new Date(2026, 11, 31, 22)], 2, january);
    assert.deepEqual(result, [
        { key: "2026-12", count: 1 },
        { key: "2027-01", count: 0 },
    ]);
});
