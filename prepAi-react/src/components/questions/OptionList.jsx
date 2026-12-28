import { Alert, Box, FormControlLabel, Radio, RadioGroup, Typography } from "@mui/material";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";

import { colors } from "../../theme/tokens";
import { hasFourOptions, letterOf } from "./format";

const TONES = {
  correct: { border: colors.success, bg: "rgba(54,147,116,0.14)", text: colors.success },
  wrong: { border: colors.danger, bg: "rgba(201,106,106,0.14)", text: colors.danger },
  picked: { border: colors.accent, bg: "rgba(120,98,199,0.14)", text: colors.text },
  plain: { border: colors.borderStrong, bg: "var(--lg-fill)", text: colors.text },
};

function Letter({ index, tone }) {
  const filled = tone !== "plain";
  return (
    <Box
      component="span"
      aria-hidden="true"
      sx={{
        width: 34,
        height: 34,
        flexShrink: 0,
        display: "grid",
        placeItems: "center",
        borderRadius: "10px",
        fontSize: "1rem",
        fontWeight: 700,
        border: `1px solid ${filled ? "transparent" : colors.borderAccent}`,
        bgcolor: tone === "picked" ? colors.accentHover : filled ? TONES[tone].border : "#FFFFFF",
        color: filled ? "#FFFFFF" : colors.text,
      }}
    >
      {letterOf(index)}
    </Box>
  );
}

// The four options, A to D. `answer` is set once the question has been marked:
// the options are then locked and show what was right.
export default function OptionList({ name, options, value, answer, onChange, disabled = false }) {
  if (!hasFourOptions(options)) {
    return (
      <Alert severity="error" sx={{ borderRadius: 2 }}>
        This question&apos;s options are missing, so it can&apos;t be answered. Please start a new set.
      </Alert>
    );
  }

  const marked = Number.isInteger(answer);
  const toneOf = (index) => {
    if (marked && index === answer) return "correct";
    if (value !== index) return "plain";
    return marked ? "wrong" : "picked";
  };

  return (
    <RadioGroup
      name={name}
      aria-label="Answer options"
      value={value ?? ""}
      onChange={(event) => onChange?.(Number(event.target.value))}
      sx={{ gap: 1.25, flexWrap: "nowrap" }}
    >
      {options.map((option, index) => {
        const tone = toneOf(index);
        const letter = <Letter index={index} tone={tone} />;
        const note = tone === "correct" ? (value === index ? "Your answer, correct" : "Correct answer") : tone === "wrong" ? "Your answer" : "";
        return (
          <FormControlLabel
            key={index}
            value={index}
            disabled={disabled || marked}
            control={<Radio icon={letter} checkedIcon={letter} sx={{ p: 0, mr: 1.75 }} />}
            label={
              <Box component="span" sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 1.5, rowGap: 0.25 }}>
                <Typography component="span" sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontWeight: tone === "plain" ? 500 : 700, color: TONES[tone].text }}>
                  {option}
                </Typography>
                {note && (
                  <Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, fontSize: "0.92rem", fontWeight: 700, color: TONES[tone].text }}>
                    {tone === "correct" ? <CheckCircleRoundedIcon sx={{ fontSize: 18 }} /> : <CancelRoundedIcon sx={{ fontSize: 18 }} />}
                    {note}
                  </Box>
                )}
              </Box>
            }
            sx={{
              m: 0,
              p: 1.25,
              minHeight: 56,
              alignItems: "center",
              border: `1px solid ${TONES[tone].border}`,
              borderRadius: "14px",
              bgcolor: TONES[tone].bg,
              transition: "background-color .2s ease, border-color .2s ease",
              "& .MuiFormControlLabel-label": { flex: 1, minWidth: 0 },
              "& .MuiFormControlLabel-label.Mui-disabled": { color: "inherit" },
              "&:focus-within": { outline: `2px solid ${colors.accent}`, outlineOffset: 2 },
              ...(marked || disabled ? {} : { "&:hover": { borderColor: colors.accent } }),
            }}
          />
        );
      })}
    </RadioGroup>
  );
}
