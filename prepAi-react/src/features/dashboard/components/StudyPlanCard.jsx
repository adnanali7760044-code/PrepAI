import { useState } from "react";
import { Alert, Box, Button, CircularProgress, Collapse, Stack, Typography } from "@mui/material";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import ScheduleRoundedIcon from "@mui/icons-material/ScheduleRounded";

import { colors, radii, gradients } from "../../../theme/tokens";
import StripedProgress from "../../../components/ui/StripedProgress";

const priorityColor = {
  high: "#6F2525",
  medium: "#716123",
  low: colors.textSecondary,
};

function Pill({ children, tone }) {
  return (
    <Box
      component="span"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 0.75,
        px: 1.4,
        py: 0.5,
        borderRadius: radii.pill,
        fontSize: "0.75rem",
        fontWeight: 600,
        color: colors.text,
        bgcolor: "rgba(120,98,199,0.12)",
        border: "1px solid rgba(120,98,199,0.18)",
        boxShadow: "inset 0 1px 0 rgba(120,98,199,0.18)",
      }}
    >
      {tone && <Box component="span" sx={{ width: 7, height: 7, borderRadius: "50%", bgcolor: tone }} />}
      {children}
    </Box>
  );
}

// The highlighted card (the reference's "Design System" card), holding the
// AI study plan generated from completed aptitude quizzes.
export default function StudyPlanCard({ studyPlan, accuracy }) {
  const { plan, loading, generating, error, generate } = studyPlan;
  const [expanded, setExpanded] = useState(false);
  const recommendations = plan?.recommendations || [];

  return (
    <Box
      component="article"
      aria-label="AI study plan"
      className="liquid-glass liquid-glass-strong liquid-reflection liquid-glass-hover"
      sx={{
        overflow: "hidden",
        mx: { lg: -1.5 },
        p: { xs: 2.25, sm: 3 },
        borderRadius: radii.xl,
        color: colors.text,
      }}
    >
      <Box sx={{ position: "relative" }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <Box sx={{ width: 9, height: 9, borderRadius: "50%", bgcolor: colors.highlightSoft, boxShadow: "0 0 0 3px rgba(120,98,199,0.25)" }} />
          <Typography sx={{ fontSize: "0.75rem", fontWeight: 600, color: "rgba(33,23,71,0.85)" }}>
            AI recommendation
          </Typography>
        </Stack>

        <Stack direction="row" spacing={2} sx={{ mt: 1.75, alignItems: "flex-start" }}>
          <Box
            sx={{
              width: { xs: 52, sm: 64 },
              height: { xs: 52, sm: 64 },
              flexShrink: 0,
              borderRadius: radii.lg,
              display: "grid",
              placeItems: "center",
              color: "#FFFFFF",
              background: gradients.accent,
              boxShadow: "0 10px 20px -12px rgba(44,30,120,0.6)",
            }}
          >
            <AutoAwesomeRoundedIcon sx={{ fontSize: { xs: 26, sm: 32 } }} />
          </Box>

          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.5}
              sx={{ alignItems: { xs: "flex-start", sm: "center" }, justifyContent: "space-between" }}
            >
              <Typography component="h3" sx={{ fontSize: "1.1rem", fontWeight: 500 }}>
                AI Study Plan
              </Typography>

              <Button
                onClick={generate}
                disabled={generating || loading}
                startIcon={generating ? <CircularProgress size={16} color="inherit" /> : <AutoAwesomeRoundedIcon />}
                sx={{
                  flexShrink: 0,
                  px: 2,
                  py: 0.75,
                  borderRadius: radii.pill,
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  color: "#FFFFFF",
                  bgcolor: colors.accent,
                  "&:hover": { bgcolor: colors.accentHover },
                  "&.Mui-disabled": { color: "#FFFFFF", bgcolor: "#A79CD9" },
                }}
              >
                {generating ? "Generating..." : plan ? "Refresh plan" : "Generate plan"}
              </Button>
            </Stack>

            <Typography sx={{ mt: 1, fontSize: "0.84rem", lineHeight: 1.65, color: "rgba(33,23,71,0.82)" }}>
              <Box component="span" sx={{ color: colors.text, fontWeight: 600 }}>
                Description:{" "}
              </Box>
              {loading
                ? "Loading your saved plan..."
                : plan?.summary ||
                  "Personalised recommendations based on your completed aptitude quizzes. Generate a plan to see what to focus on next."}
            </Typography>
          </Box>
        </Stack>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}

        {/* Focus areas + accuracy */}
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={{ xs: 2, md: 3 }}
          sx={{ mt: 2.5, alignItems: { xs: "stretch", md: "center" } }}
        >
          <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1, alignItems: "center", flex: 1 }}>
            <Typography sx={{ fontSize: "0.78rem", fontWeight: 600, color: "rgba(33,23,71,0.85)", mr: 0.5 }}>
              Focus areas:
            </Typography>
            {recommendations.length ? (
              recommendations.slice(0, 3).map((item, index) => (
                <Pill key={`${item.topic}-${index}`} tone={priorityColor[String(item.priority).toLowerCase()]}>
                  {item.topic || "Preparation focus"}
                </Pill>
              ))
            ) : (
              <Pill>Generate a plan to see them</Pill>
            )}
          </Stack>

          <Box sx={{ width: { xs: "100%", md: 300 }, flexShrink: 0 }}>
            <StripedProgress value={accuracy} label="Aptitude accuracy" color={colors.highlight} onDark />
          </Box>
        </Stack>

        {/* Full recommendations */}
        {recommendations.length > 0 && (
          <>
            <Button
              onClick={() => setExpanded((open) => !open)}
              aria-expanded={expanded}
              endIcon={
                <ExpandMoreRoundedIcon
                  sx={{ transition: "transform 0.2s ease", transform: expanded ? "rotate(180deg)" : "none" }}
                />
              }
              sx={{ mt: 2, px: 0, color: colors.text, fontWeight: 600, fontSize: "0.82rem", "&:hover": { bgcolor: "transparent", textDecoration: "underline" } }}
            >
              {expanded ? "Hide recommendations" : `View all ${recommendations.length} recommendations`}
            </Button>

            <Collapse in={expanded} timeout="auto" unmountOnExit>
              <Box
                sx={{
                  mt: 1.5,
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" },
                  gap: 1.5,
                }}
              >
                {recommendations.map((item, index) => (
                  <Box
                    key={`${item.topic}-detail-${index}`}
                    className="liquid-glass-border"
                    sx={{
                      p: 2,
                      borderRadius: radii.lg,
                      bgcolor: "rgba(44,30,120,0.096)",
                      border: "1px solid rgba(120,98,199,0.12)",
                      boxShadow: "inset 0 1px 0 rgba(120,98,199,0.08)",
                    }}
                  >
                    <Stack direction="row" spacing={1} sx={{ alignItems: "center", justifyContent: "space-between" }}>
                      <Typography sx={{ fontWeight: 600, fontSize: "0.9rem" }}>
                        {item.topic || "Preparation focus"}
                      </Typography>
                      {item.priority && (
                        <Pill tone={priorityColor[String(item.priority).toLowerCase()]}>{item.priority}</Pill>
                      )}
                    </Stack>
                    {item.reason && (
                      <Typography sx={{ mt: 1, fontSize: "0.8rem", color: "rgba(33,23,71,0.78)", lineHeight: 1.6 }}>
                        {item.reason}
                      </Typography>
                    )}
                    {item.action && (
                      <Typography sx={{ mt: 1, fontSize: "0.8rem", lineHeight: 1.6 }}>
                        <Box component="span" sx={{ fontWeight: 600 }}>
                          Suggested action:{" "}
                        </Box>
                        {item.action}
                      </Typography>
                    )}
                    {item.duration && (
                      <Stack direction="row" spacing={0.75} sx={{ mt: 1.25, alignItems: "center", color: "rgba(33,23,71,0.75)" }}>
                        <ScheduleRoundedIcon sx={{ fontSize: 15 }} />
                        <Typography sx={{ fontSize: "0.75rem" }}>{item.duration}</Typography>
                      </Stack>
                    )}
                  </Box>
                ))}
              </Box>
            </Collapse>
          </>
        )}
      </Box>
    </Box>
  );
}
