import { Box, Chip, Stack, Typography } from "@mui/material";

import { colors } from "../../theme/tokens";

// The opening header every module page starts with: a large chrome icon tile,
// the module name, a short description, a few facts and the module's actions.
export default function ModuleHeader({ module, title, description, eyebrow, facts = [], actions, children }) {
  const Icon = module.icon;
  const tint = module.tint || colors.chrome;

  return (
    <Box
      component="header"
      className="liquid-glass liquid-glass-panel liquid-glow"
      sx={{
        position: "relative",
        overflow: "hidden",
        borderRadius: { xs: "24px", md: "30px" },
        p: { xs: 2.5, sm: 3.5, md: 4.5 },
        mb: { xs: 2.5, md: 3.5 },
      }}
    >
      {/* Large faint icon in the corner gives each module its own identity */}
      <Box
        aria-hidden="true"
        sx={{
          position: "absolute",
          right: { xs: -30, md: -10 },
          bottom: { xs: -40, md: -55 },
          color: colors.accent,
          opacity: 0.16,
          pointerEvents: "none",
          "& svg": { fontSize: { xs: 180, md: 260 } },
        }}
      >
        <Icon />
      </Box>

      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={{ xs: 2.5, md: 4 }}
        sx={{ position: "relative", alignItems: { md: "center" } }}
      >
        <Box
          className="liquid-chrome liquid-glass-border"
          sx={{
            width: { xs: 64, md: 84 },
            height: { xs: 64, md: 84 },
            flexShrink: 0,
            borderRadius: { xs: "20px", md: "26px" },
            display: "grid",
            placeItems: "center",
            color: "#FFFFFF",
            boxShadow: `0 18px 40px -18px ${tint}`,
          }}
        >
          <Icon sx={{ fontSize: { xs: 34, md: 44 } }} />
        </Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          {eyebrow && (
            <Typography
              sx={{
                fontSize: "0.82rem",
                fontWeight: 700,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: colors.textSecondary,
                mb: 0.5,
              }}
            >
              {eyebrow}
            </Typography>
          )}
          <Typography
            component="h1"
            className="liquid-chrome-text"
            sx={{ fontSize: { xs: "2.5rem", sm: "3rem", md: "3.6rem" }, lineHeight: 1.02, fontWeight: 500 }}
          >
            {title || module.label}
          </Typography>
          <Typography sx={{ mt: 1, color: colors.textSecondary, fontSize: { xs: "1.08rem", md: "1.18rem" }, maxWidth: 720 }}>
            {description || module.description}
          </Typography>
          {facts.length > 0 && (
            <Stack direction="row" sx={{ mt: 2, flexWrap: "wrap", gap: 1 }}>
              {facts.map((fact) => (
                <Chip
                  key={fact}
                  label={fact}
                  className="liquid-glass-border"
                  sx={{ bgcolor: "rgba(120,98,199,0.06)", color: colors.text, fontSize: "0.95rem", fontWeight: 600 }}
                />
              ))}
            </Stack>
          )}
        </Box>

        {actions && (
          <Stack direction={{ xs: "row", md: "column" }} spacing={1.25} sx={{ flexShrink: 0, flexWrap: "wrap", gap: { xs: 1.25, md: 0 } }}>
            {actions}
          </Stack>
        )}
      </Stack>

      {children}
    </Box>
  );
}
