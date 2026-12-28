import { Box, Typography } from "@mui/material";
import { colors, fonts } from "../../theme/tokens";

const CODE = /[;{}]|\w\(.*\)|\b(SELECT|INSERT|UPDATE|CREATE|WHERE|def|class|for|print|return)\b|^\s*#include|^\s{2,}\S/m;

// Splits text into paragraphs and code. Code is anything between ``` marks or,
// for technical questions, a separate block that looks like a program.
function toBlocks(text, technical) {
  return String(text ?? "")
    .split(/```[a-z+]*\n?/i)
    .flatMap((part, fenced) => {
      if (fenced % 2) return [{ code: true, text: part.trimEnd() }];
      return part.split(/\n{2,}/).filter((block) => block.trim()).map((block, index) => ({
        code: technical && index > 0 && CODE.test(block),
        text: block.replace(/^\n+|\s+$/g, ""),
      }));
    });
}

export default function QuestionText({ text, technical = false, sx }) {
  return (
    <Box sx={{ mb: 2.5, ...sx }}>
      {toBlocks(text, technical).map((block, index) =>
        block.code ? (
          <Box
            key={index}
            component="pre"
            tabIndex={0}
            aria-label="Code"
            sx={{
              m: 0,
              my: 1.5,
              p: 2,
              overflowX: "auto",
              borderRadius: "14px",
              border: `1px solid ${colors.borderStrong}`,
              bgcolor: colors.cardSubtle,
              color: colors.text,
              fontFamily: fonts.mono,
              fontSize: "0.95rem",
              lineHeight: 1.6,
            }}
          >
            {block.text}
          </Box>
        ) : (
          <Typography key={index} sx={{ fontSize: "1.15rem", fontWeight: 600, lineHeight: 1.65, whiteSpace: "pre-wrap", overflowWrap: "anywhere", mt: index ? 1.5 : 0 }}>
            {block.text}
          </Typography>
        )
      )}
    </Box>
  );
}
