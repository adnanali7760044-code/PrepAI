import { Box, Stack, Typography } from "@mui/material";
import { colors, radii } from "../../theme/tokens";

// Liquid Glass surface for the dashboard's right-hand widgets.
// `glow` adds soft white light from the top edge (liquid-glow).
export default function WidgetCard({ title, subtitle, action, glow = false, children, sx }) {
  return (
    <Box
      component="section"
      aria-label={typeof title === "string" ? title : undefined}
      className={glow ? "liquid-glass liquid-glass-panel liquid-glow" : "liquid-glass liquid-glass-panel"}
      sx={{
        p: { xs: 2.25, sm: 2.5 },
        borderRadius: radii.xl,
        ...sx,
      }}
    >
      {(title || action) && (
        <Stack
          direction="row"
          spacing={1}
          sx={{ position: "relative", alignItems: "flex-start", justifyContent: "space-between", mb: 2 }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography component="h2" sx={{ fontSize: "1rem", fontWeight: 600, color: colors.text }}>
              {title}
            </Typography>
            {subtitle && (
              <Typography sx={{ mt: 0.3, fontSize: "0.76rem", color: colors.textSecondary }}>{subtitle}</Typography>
            )}
          </Box>
          {action}
        </Stack>
      )}
      <Box sx={{ position: "relative" }}>{children}</Box>
    </Box>
  );
}
