import { Box, Button, ButtonBase, Stack } from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";

import { colors } from "../../theme/tokens";

const STATES = {
  open: { label: "not answered", bg: "#FFFFFF", color: colors.text },
  answered: { label: "answered", bg: "rgba(120,98,199,0.2)", color: colors.text },
  correct: { label: "correct", bg: colors.success, color: "#FFFFFF" },
  wrong: { label: "incorrect", bg: colors.danger, color: "#FFFFFF" },
};

// Numbered buttons: one per question, coloured by its state.
export function QuestionNumbers({ states, current, onGo }) {
  return (
    <Stack component="nav" aria-label="Questions" direction="row" sx={{ flexWrap: "wrap", gap: 1 }}>
      {states.map((state, index) => {
        const style = STATES[state] || STATES.open;
        const active = index === current;
        return (
          <ButtonBase
            key={index}
            onClick={() => onGo(index)}
            aria-label={`Question ${index + 1}, ${style.label}`}
            aria-current={active ? "step" : undefined}
            sx={{
              width: 44,
              height: 44,
              borderRadius: "12px",
              fontFamily: "inherit",
              fontSize: "1rem",
              fontWeight: 700,
              bgcolor: style.bg,
              color: style.color,
              border: `1px solid ${colors.borderAccent}`,
              outline: active ? `2px solid ${colors.accentHover}` : "none",
              outlineOffset: 2,
              "&:focus-visible": { outline: `3px solid ${colors.accent}` },
            }}
          >
            {index + 1}
          </ButtonBase>
        );
      })}
    </Stack>
  );
}

export function StepButtons({ current, count, onGo }) {
  return (
    <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1.5, mt: 3 }}>
      <Button className="liquid-glass-button-secondary" startIcon={<ArrowBackRoundedIcon />} disabled={current === 0} onClick={() => onGo(current - 1)} sx={{ px: 2.25 }}>
        Previous
      </Button>
      <Button className="liquid-glass-button-secondary" endIcon={<ArrowForwardRoundedIcon />} disabled={current >= count - 1} onClick={() => onGo(current + 1)} sx={{ px: 2.25 }}>
        Next
      </Button>
    </Box>
  );
}
