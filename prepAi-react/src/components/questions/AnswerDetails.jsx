import { Alert, Box, Stack, Typography } from "@mui/material";

import { colors } from "../../theme/tokens";
import { letterOf } from "./format";
import QuestionText from "./QuestionText";

const PANEL = {
  plain: { bgcolor: "var(--lg-fill)", border: `1px solid ${colors.borderStrong}` },
  violet: { bgcolor: "rgba(120,98,199,0.12)", border: `1px solid ${colors.borderAccent}` },
  green: { bgcolor: "rgba(54,147,116,0.12)", border: "1px solid rgba(88,175,143,0.4)" },
};
const bodySx = { color: colors.textSecondary, whiteSpace: "pre-wrap", overflowWrap: "anywhere", lineHeight: 1.75 };

// Messages about a set, such as "these questions come from the question bank".
export function Notices({ items, sx }) {
  if (!items?.length) return null;
  return (
    <Stack spacing={1} sx={{ mb: 3, ...sx }}>
      {items.map((text) => (
        <Alert key={text} severity="info" sx={{ borderRadius: 2 }}>{text}</Alert>
      ))}
    </Stack>
  );
}

// A titled block. Nothing is drawn when there is nothing to show.
export function Section({ title, tone, children }) {
  if (!children || (Array.isArray(children) && !children.some(Boolean))) return null;
  return (
    <Box sx={tone ? { p: 2, borderRadius: "14px", ...PANEL[tone] } : undefined}>
      <Typography component="h4" sx={{ fontWeight: 700, fontSize: "1.05rem", mb: 0.75 }}>{title}</Typography>
      {typeof children === "string" ? <Typography sx={bodySx}>{children}</Typography> : children}
    </Box>
  );
}

export function PointList({ items }) {
  if (!items?.length) return null;
  return (
    <Box component="ul" sx={{ ...bodySx, whiteSpace: "normal", m: 0, pl: 2.5 }}>
      {items.map((point) => <li key={point}>{point}</li>)}
    </Box>
  );
}

// Correct or not, the right option, and the steps that lead to it.
export function Verdict({ options, selected, answer, explanation }) {
  const answered = Number.isInteger(selected);
  const correct = selected === answer;
  return (
    <Box role="status" sx={{ mt: 2, p: 2, borderRadius: "14px", ...PANEL[correct ? "green" : "plain"] }}>
      <Typography sx={{ fontWeight: 700, color: correct ? colors.success : colors.danger }}>
        {correct ? "Correct!" : `${answered ? "Not quite." : "Not answered."} The answer is ${letterOf(answer)}: ${options[answer]}`}
      </Typography>
      {explanation && <Typography sx={{ ...bodySx, mt: 0.75 }}>{explanation}</Typography>}
    </Box>
  );
}

const STAR = [["situation", "Situation"], ["task", "Task"], ["action", "Action"], ["result", "Result"]];

export function StarExample({ star }) {
  if (!star?.situation) return null;
  return (
    <Section title="The same answer in STAR form">
      <Box component="dl" sx={{ m: 0, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "110px 1fr" }, columnGap: 2, rowGap: { xs: 0.25, sm: 1 } }}>
        {STAR.map(([key, label]) => (
          <Box key={key} sx={{ display: "contents" }}>
            <Typography component="dt" sx={{ fontWeight: 700, color: colors.highlightSoft, mt: { xs: 1, sm: 0 } }}>{label}</Typography>
            <Typography component="dd" sx={{ ...bodySx, m: 0 }}>{star[key]}</Typography>
          </Box>
        ))}
      </Box>
    </Section>
  );
}

// Everything to learn from a written technical question.
export function TechnicalModelAnswer({ question }) {
  return (
    <Stack spacing={2.5}>
      <Section title="Model answer" tone="green">{question.expectedAnswer}</Section>
      <Section title="Important points">{question.keyPoints?.length ? <PointList items={question.keyPoints} /> : null}</Section>
      <Section title="Explanation">{question.explanation}</Section>
      <Section title="Example">
        {question.example ? <QuestionText text={question.example} technical sx={{ mb: 0, "& p": { ...bodySx, fontSize: "1rem", fontWeight: 400 } }} /> : null}
      </Section>
      <Section title="Follow-up questions to prepare for">{question.followUps?.length ? <PointList items={question.followUps} /> : null}</Section>
    </Stack>
  );
}

// How to answer an HR question, with a sample.
export function HrGuidance({ guide }) {
  return (
    <Stack spacing={2.5}>
      <Section title="How to structure your answer">{guide.structure}</Section>
      <Section title="Important points">{guide.keyPoints?.length ? <PointList items={guide.keyPoints} /> : null}</Section>
      <Section title="Sample answer" tone="green">{guide.sampleAnswer}</Section>
      <StarExample star={guide.starExample} />
    </Stack>
  );
}

const MARKED_BY = { ai: "AI feedback", basic: "Basic check (not AI)", none: "Feedback" };

// The learner's own answer and what was said about it.
export function WrittenFeedback({ question }) {
  const improved = question.improvedAnswer;
  const isCopy = [question.expectedAnswer, question.sampleAnswer].includes(improved);
  return (
    <Stack spacing={2.5}>
      <Section title="Your answer" tone="plain">{question.userAnswer?.trim() || "Not answered"}</Section>
      <Section title={MARKED_BY[question.evaluation] || "Feedback"} tone="violet">{question.feedback}</Section>
      <Section title="Your answer, improved">{improved && !isCopy ? improved : null}</Section>
    </Stack>
  );
}
