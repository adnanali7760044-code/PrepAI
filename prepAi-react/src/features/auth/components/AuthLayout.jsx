import CheckIcon from "@mui/icons-material/CheckCircleRounded";
import { Box, Stack, Typography } from "@mui/material";

import { colors } from "../../../theme/tokens";

const assurances = [
  "Practice at your own pace",
  "Keep your progress in one place",
  "Prepare for every interview round",
];

// Two-panel glass card used by every login and sign-up page.
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <Box sx={{ maxWidth: 1040, mx: "auto", px: { xs: 2, sm: 3 }, py: { xs: 2, md: 5 } }}>
      <Box
        className="liquid-glass liquid-glass-panel"
        sx={{
          overflow: "hidden",
          borderRadius: { xs: "24px", md: "32px" },
          display: "grid",
          gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 0.9fr) minmax(0, 1.1fr)" },
          minHeight: { md: 600 },
        }}
      >
        {/* Brand panel */}
        <Box
          className="liquid-glass liquid-glass-light liquid-glow"
          sx={{
            display: { xs: "none", md: "flex" },
            flexDirection: "column",
            justifyContent: "space-between",
            p: 5,
            borderRadius: 0,
          }}
        >
          <Typography className="liquid-chrome-text" sx={{ fontSize: "1.9rem", fontWeight: 600 }}>
            PrepAI
          </Typography>
          <Box>
            <Typography
              component="p"
              className="liquid-chrome-text"
              sx={{ fontSize: "3.1rem", lineHeight: 1.02, fontWeight: 500, letterSpacing: "-0.02em" }}
            >
              Prepare.
              <br />
              Practice.
              <br />
              <span className="hero-accent">Succeed.</span>
            </Typography>
            <Typography sx={{ mt: 2.5, color: colors.textSecondary, fontSize: "1.15rem", lineHeight: 1.6, maxWidth: 340 }}>
              Your next chapter starts with preparation. One account keeps every quiz, problem and interview together.
            </Typography>
          </Box>
          <Stack spacing={1.25}>
            {assurances.map((item) => (
              <Stack key={item} direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
                <CheckIcon sx={{ fontSize: 19, color: colors.silver }} />
                <Typography sx={{ fontSize: "1.05rem", color: colors.text }}>{item}</Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        {/* Form panel */}
        <Box sx={{ p: { xs: 3, sm: 5 }, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <Typography
            component="h1"
            className="liquid-chrome-text"
            sx={{ fontSize: { xs: "2.5rem", sm: "3rem" }, lineHeight: 1.05, fontWeight: 500 }}
          >
            {title}
          </Typography>
          {subtitle && (
            <Typography sx={{ mt: 1, mb: 3, color: colors.textSecondary, fontSize: "1.12rem" }}>{subtitle}</Typography>
          )}
          {children}
        </Box>
      </Box>
    </Box>
  );
}
