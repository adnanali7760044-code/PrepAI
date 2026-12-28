import { useRef } from "react";
import { Box, Stack } from "@mui/material";

import { colors, fonts } from "../../../theme/tokens";
import { EMPTY_CODE } from "./authValidation";

const onlyDigits = (text) => text.replace(/\D/g, "");

// Six boxes for a 6-digit code. `digits` is an array of six strings.
// Typing moves forward, Backspace moves back, and pasting (or a phone's
// "code from Mail" suggestion) fills every box.
export default function CodeInput({ digits, onChange, error, disabled, autoFocus }) {
  const boxes = useRef([]);

  const focus = (index) => {
    const box = boxes.current[Math.max(0, Math.min(5, index))];
    box?.focus();
    box?.select();
  };

  function fill(start, text) {
    const next = [...digits];
    text.split("").forEach((digit, offset) => {
      if (start + offset < 6) next[start + offset] = digit;
    });
    onChange(next);
    focus(start + text.length);
  }

  function handleChange(index, event) {
    const text = onlyDigits(event.target.value);
    if (!event.target.value) {
      onChange(digits.map((digit, i) => (i === index ? "" : digit)));
      return;
    }
    if (!text) return; // Letters and symbols are ignored.
    // A whole code can arrive in one box. Otherwise keep the newest digit.
    if (text.length >= 6) fill(0, text.slice(0, 6));
    else if (text.length === 2 && digits[index]) fill(index, text.replace(digits[index], "") || text[1]);
    else fill(index, text);
  }

  function handleKeyDown(index, event) {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      event.preventDefault();
      onChange(digits.map((digit, i) => (i === index - 1 ? "" : digit)));
      focus(index - 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focus(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focus(index + 1);
    }
  }

  function handlePaste(index, event) {
    event.preventDefault();
    const text = onlyDigits(event.clipboardData.getData("text"));
    if (!text) return;
    if (text.length >= 6) fill(0, text.slice(0, 6));
    else fill(index, text);
  }

  return (
    <Stack direction="row" role="group" aria-label="6-digit code" sx={{ gap: { xs: 0.75, sm: 1.25 }, justifyContent: "space-between" }}>
      {EMPTY_CODE.map((_, index) => (
        <Box
          key={index}
          component="input"
          ref={(element) => {
            boxes.current[index] = element;
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          autoFocus={autoFocus && index === 0}
          aria-label={`Digit ${index + 1} of 6`}
          aria-invalid={Boolean(error)}
          disabled={disabled}
          value={digits[index]}
          onChange={(event) => handleChange(index, event)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={(event) => handlePaste(index, event)}
          onFocus={(event) => event.target.select()}
          sx={{
            // width 0: an input's natural width would push the card off a phone screen.
            flex: "1 1 0",
            width: 0,
            minWidth: 0,
            maxWidth: 64,
            height: { xs: 54, sm: 64 },
            p: 0,
            textAlign: "center",
            fontFamily: `${fonts.mono} !important`,
            fontSize: { xs: "1.4rem", sm: "1.7rem" },
            fontWeight: 600,
            color: colors.text,
            caretColor: colors.text,
            background: "linear-gradient(180deg, rgba(120,98,199,0.07) 0%, rgba(120,98,199,0.015) 100%), #FFFFFF",
            border: `1px solid ${error ? colors.danger : digits[index] ? "rgba(33,23,71,0.55)" : "rgba(120,98,199,0.2)"}`,
            borderRadius: "14px",
            boxShadow: "inset 0 1px 0 rgba(120,98,199,0.12)",
            outline: "none",
            transition: "border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease",
            "&:focus": {
              borderColor: colors.text,
              boxShadow: "0 0 0 3px rgba(120,98,199,0.14), inset 0 1px 0 rgba(120,98,199,0.18)",
              transform: "translateY(-1px)",
            },
            "&:disabled": { opacity: 0.55 },
          }}
        />
      ))}
    </Stack>
  );
}
