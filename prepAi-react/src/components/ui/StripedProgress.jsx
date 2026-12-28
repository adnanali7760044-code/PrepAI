import { Box, Stack, Typography } from "@mui/material";
import { colors, radii } from "../../theme/tokens";

// Striped progress bar with a value pill, as in the reference design.
// `value` is 0-100 or null (shown as "--").
export default function StripedProgress({ value, label = "Progress", color = colors.highlight, onDark = false }) {
  const safe = value == null ? 0 : Math.max(0, Math.min(100, Math.round(value)));

  return (
    <Stack direction="row" spacing={1.25} sx={{ alignItems: "center", width: "100%" }}>
      {label && (
        <Typography
          sx={{ fontSize: "0.78rem", fontWeight: 600, color: onDark ? "rgba(33,23,71,0.85)" : colors.textSecondary, whiteSpace: "nowrap" }}
        >
          {label}:
        </Typography>
      )}

      <Box
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value == null ? undefined : safe}
        sx={{
          position: "relative",
          flex: 1,
          minWidth: 60,
          height: 9,
          borderRadius: radii.pill,
          overflow: "hidden",
          bgcolor: onDark ? "rgba(120,98,199,0.14)" : "rgba(120,98,199,0.14)",
        }}
      >
        <Box
          sx={{
            width: `${safe}%`,
            height: "100%",
            borderRadius: radii.pill,
            bgcolor: color,
            backgroundImage: "linear-gradient(90deg, #D3B2CF, #7862C7)",
            transition: "width 0.6s ease",
          }}
        />
      </Box>

      <Box
        sx={{
          minWidth: 46,
          px: 1,
          py: 0.25,
          borderRadius: radii.pill,
          textAlign: "center",
          fontSize: "0.75rem",
          fontWeight: 600,
          color: onDark ? colors.text : colors.text,
          bgcolor: onDark ? "rgba(120,98,199,0.18)" : "rgba(120,98,199,0.14)",
        }}
      >
        {value == null ? "--" : `${safe}%`}
      </Box>
    </Stack>
  );
}
