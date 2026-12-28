import { MODULES, MODULE_ORDER, flattenActivity } from "./activity";

function csvCell(value) {
  if (value == null) return "";
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function row(...cells) {
  return cells.map(csvCell).join(",");
}

// Builds a CSV progress report from the real /api/dashboard response.
export function buildReportCsv({ analytics, activity, userName }) {
  const lines = [];
  const now = new Date();

  lines.push(row("PrepAI progress report"));
  lines.push(row("Student", userName || ""));
  lines.push(row("Generated", now.toLocaleString()));
  lines.push("");

  lines.push(row("Module", "Sessions / attempts", "Questions", "Average score (%)"));
  MODULE_ORDER.forEach((key) => {
    const data = analytics?.[key] || {};
    const count = key === "coding" ? data.attempts ?? 0 : data.sessions ?? 0;
    lines.push(row(MODULES[key].label, count, data.questions ?? "", data.averageScore ?? ""));
  });
  lines.push("");

  if (activity?.monthly?.length) {
    lines.push(row("Month", "Sessions"));
    activity.monthly.forEach((item) => lines.push(row(item.key, item.count)));
    lines.push("");
  }

  lines.push(row("Recent activity", "Module", "Details", "Score (%)", "Date"));
  flattenActivity(analytics).forEach((item) => {
    lines.push(
      row(
        item.title,
        item.module.label,
        [item.difficulty, item.language, item.questions != null ? `${item.questions} questions` : null]
          .filter(Boolean)
          .join(" / "),
        item.percent ?? "",
        item.date ? item.date.toLocaleString() : ""
      )
    );
  });

  return lines.join("\n");
}

export function downloadTextFile(text, fileName, type = "text/csv;charset=utf-8") {
  const blob = new Blob(["﻿", text], { type }); // BOM so Excel reads UTF-8
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
