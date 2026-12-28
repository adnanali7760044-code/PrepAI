// Icons match each module's identity in the sidebar and page headers.
import PsychologyRoundedIcon from "@mui/icons-material/PsychologyRounded";
import CodeRoundedIcon from "@mui/icons-material/CodeRounded";
import MemoryRoundedIcon from "@mui/icons-material/MemoryRounded";
import Diversity3RoundedIcon from "@mui/icons-material/Diversity3Rounded";

// Display details for each practice module returned by /api/dashboard.
export const MODULES = {
  aptitude: {
    key: "aptitude",
    label: "Aptitude",
    noun: "Aptitude quiz",
    color: "#211747",
    icon: PsychologyRoundedIcon,
    practicePath: "/aptitude",
    historyPath: "/aptitude",
  },
  coding: {
    key: "coding",
    label: "Coding",
    noun: "Coding attempt",
    color: "#2D4367",
    icon: CodeRoundedIcon,
    practicePath: "/coding",
    historyPath: "/coding/history",
  },
  technical: {
    key: "technical",
    label: "Technical",
    noun: "Technical interview",
    color: "#3A3068",
    icon: MemoryRoundedIcon,
    practicePath: "/interview/technical",
    historyPath: "/interview/history",
  },
  hr: {
    key: "hr",
    label: "HR",
    noun: "HR interview",
    color: "#3A3068",
    icon: Diversity3RoundedIcon,
    practicePath: "/interview/hr",
    historyPath: "/interview/hr",
  },
};

export const MODULE_ORDER = ["aptitude", "coding", "technical", "hr"];

// Preferred modules (from Settings) first, then the rest in the usual order.
export function orderModules(preferred) {
  const first = (preferred || []).filter((key) => MODULE_ORDER.includes(key));
  return [...first, ...MODULE_ORDER.filter((key) => !first.includes(key))];
}

function toDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

// Interview scores are out of 10 per question (same formula as the backend).
function recordPercent(moduleKey, record) {
  if (record.percentage != null) return record.percentage;
  if ((moduleKey === "technical" || moduleKey === "hr") && record.questions) {
    return Math.round(((record.score || 0) / (record.questions * 10)) * 100);
  }
  return null;
}

// Flattens analytics.{module}.records into one list, newest first.
export function flattenActivity(analytics) {
  if (!analytics) return [];

  const items = [];
  MODULE_ORDER.forEach((moduleKey) => {
    const records = analytics[moduleKey]?.records || [];
    records.forEach((record, index) => {
      items.push({
        id: `${moduleKey}-${index}-${record.completedAt || ""}`,
        module: MODULES[moduleKey],
        title: record.title || MODULES[moduleKey].noun,
        difficulty: record.difficulty || null,
        language: record.language || null,
        questions: record.questions ?? null,
        score: record.score ?? null,
        percent: recordPercent(moduleKey, record),
        date: toDate(record.completedAt),
      });
    });
  });

  return items.sort((a, b) => (b.date?.getTime() || 0) - (a.date?.getTime() || 0));
}

export function isToday(date) {
  if (!date) return false;
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

export function relativeDay(date) {
  if (!date) return "Date not available";
  if (isToday(date)) return "Today";
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate()
  ) {
    return "Yesterday";
  }
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export function timeOfDay(date) {
  if (!date) return "";
  return date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}

// One line describing the record, e.g. "Medium · 10 questions".
export function describeActivity(item) {
  return [
    item.difficulty && String(item.difficulty).replace(/^./, (c) => c.toUpperCase()),
    item.language,
    item.questions != null ? `${item.questions} questions` : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

// Fallback when the backend does not send `activity` yet: builds the same
// shape from the recent records (fewer data points, but never invented).
export function deriveActivity(analytics) {
  const dates = flattenActivity(analytics).map((item) => item.date).filter(Boolean);
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const count = (start, end) => dates.filter((d) => d >= start && d < end).length;

  const monthly = [];
  for (let i = 5; i >= 0; i -= 1) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    monthly.push({ key: `${start.getFullYear()}-${pad(start.getMonth() + 1)}`, count: count(start, end) });
  }

  const daily = [];
  for (let i = 6; i >= 0; i -= 1) {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i + 1);
    daily.push({
      key: `${start.getFullYear()}-${pad(start.getMonth() + 1)}-${pad(start.getDate())}`,
      count: count(start, end),
    });
  }

  return { monthly, daily };
}
