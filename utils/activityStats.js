// Counts practice sessions over time for the dashboard activity chart.
// Input: a list of dates (Date, string or number). Invalid dates are ignored.

function toValidDate(value) {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
}

function countBetween(dates, start, end) {
    return dates.filter((date) => date >= start && date < end).length;
}

// Last `months` calendar months, oldest first: [{ key: "2026-07", count }]
function monthlyCounts(values, months = 6, now = new Date()) {
    const dates = values.map(toValidDate).filter(Boolean);
    const result = [];

    for (let i = months - 1; i >= 0; i -= 1) {
        const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
        const key = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}`;
        result.push({ key, count: countBetween(dates, start, end) });
    }

    return result;
}

// Last `days` days including today, oldest first: [{ key: "2026-12-15", count }]
function dailyCounts(values, days = 7, now = new Date()) {
    const dates = values.map(toValidDate).filter(Boolean);
    const result = [];

    for (let i = days - 1; i >= 0; i -= 1) {
        const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i + 1);
        const key = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}-${String(start.getDate()).padStart(2, "0")}`;
        result.push({ key, count: countBetween(dates, start, end) });
    }

    return result;
}

module.exports = { monthlyCounts, dailyCounts };
