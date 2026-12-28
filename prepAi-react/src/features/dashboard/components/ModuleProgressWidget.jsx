import { useNavigate } from "react-router-dom";
import { Box, Button, ButtonBase, Stack, Tooltip, Typography } from "@mui/material";
import ExploreRoundedIcon from "@mui/icons-material/ExploreRounded";
import InsightsRoundedIcon from "@mui/icons-material/InsightsRounded";

import { colors, radii } from "../../../theme/tokens";
import WidgetCard from "../../../components/ui/WidgetCard";
import { MODULES, orderModules } from "../utils/activity";
import { useAuth } from "../../auth/context/authContext";

const singular = { quizzes: "quiz", attempts: "attempt", sessions: "session" };
const plural = (count, word) => `${count} ${count === 1 ? singular[word] || word : word}`;

function moduleStats(key, analytics) {
  const data = analytics?.[key] || {};
  if (key === "coding") {
    return {
      count: data.attempts ?? 0,
      unit: "attempts",
      detail: `${data.uniqueProblemsAttempted ?? 0} unique problems`,
      percent: null,
    };
  }
  if (key === "aptitude") {
    return {
      count: data.sessions ?? 0,
      unit: "quizzes",
      detail: `${data.correctAnswers ?? 0}/${data.questions ?? 0} correct`,
      percent: data.averageScore ?? null,
    };
  }
  return {
    count: data.sessions ?? 0,
    unit: "sessions",
    detail: `${data.questions ?? 0} questions answered`,
    percent: data.averageScore ?? null,
  };
}

// Empty-state illustration (mirrors the reference's file preview).
function EmptyIllustration() {
  return (
    <Box sx={{ position: "relative", height: 112, display: "grid", placeItems: "center" }}>
      <Box
        sx={{
          position: "absolute",
          width: 150,
          height: 64,
          top: 12,
          borderRadius: radii.lg,
          bgcolor: colors.cardRaised,
          opacity: 0.55,
          transform: "rotate(-4deg)",
        }}
      />
      <Stack
        direction="row"
        spacing={1.5}
        sx={{
          position: "relative",
          alignItems: "center",
          width: 180,
          p: 1.5,
          borderRadius: radii.lg,
          bgcolor: colors.cardRaised,
          border: `1px solid ${colors.borderStrong}`,
          boxShadow: "0 14px 30px -12px rgba(44,30,120,0.21)",
        }}
      >
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            display: "grid",
            placeItems: "center",
            color: colors.highlight,
            bgcolor: "rgba(120,98,199,0.16)",
            border: "1px solid rgba(120,98,199,0.4)",
          }}
        >
          <InsightsRoundedIcon sx={{ fontSize: 18 }} />
        </Box>
        <Box sx={{ flex: 1 }}>
          <Box sx={{ height: 7, width: "80%", borderRadius: 4, bgcolor: "rgba(120,98,199,0.35)" }} />
          <Box sx={{ mt: 1, height: 7, width: "55%", borderRadius: 4, bgcolor: "rgba(120,98,199,0.2)" }} />
        </Box>
      </Stack>
    </Box>
  );
}

// Per-module progress (sits where the reference has "My files").
export default function ModuleProgressWidget({ analytics }) {
  const navigate = useNavigate();
  const { preferences } = useAuth();
  const order = orderModules(preferences?.modules);
  const rows = order.map((key) => ({ module: MODULES[key], ...moduleStats(key, analytics) }));
  const total = rows.reduce((sum, row) => sum + row.count, 0);

  return (
    <WidgetCard title="My progress" subtitle={total ? `${total} saved sessions across 4 modules` : undefined}>
      {total === 0 ? (
        <>
          <EmptyIllustration />
          <Typography sx={{ mt: 1, textAlign: "center", fontSize: "0.84rem", color: colors.textSecondary }}>
            You have not completed any practice yet
          </Typography>
        </>
      ) : (
        <Stack spacing={1}>
          {rows.map(({ module, count, unit, detail, percent }) => {
            const Icon = module.icon;
            return (
              <ButtonBase
                key={module.key}
                onClick={() => navigate(module.historyPath)}
                aria-label={`${module.label}: ${plural(count, unit)}. Open history`}
                className="liquid-glass liquid-glass-light liquid-glass-hover"
                sx={{
                  width: "100%",
                  justifyContent: "flex-start",
                  gap: 1.5,
                  p: 1.25,
                  borderRadius: radii.md,
                  textAlign: "left",
                  fontFamily: "inherit",
                }}
              >
                <Box
                  className="liquid-glass-icon"
                  sx={{
                    width: 34,
                    height: 34,
                    borderRadius: radii.sm,
                    flexShrink: 0,
                    display: "grid",
                    placeItems: "center",
                    color: module.color,
                  }}
                >
                  <Icon sx={{ fontSize: 18 }} />
                </Box>

                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Stack direction="row" sx={{ alignItems: "baseline", justifyContent: "space-between", gap: 1 }}>
                    <Typography sx={{ fontSize: "0.84rem", fontWeight: 600, color: colors.text }}>
                      {module.label}
                    </Typography>
                    <Typography sx={{ fontSize: "0.78rem", fontWeight: 600, color: percent == null ? colors.textSecondary : colors.text }}>
                      {percent == null ? plural(count, unit) : `${percent}%`}
                    </Typography>
                  </Stack>
                  <Typography sx={{ fontSize: "0.72rem", color: colors.textSecondary }}>
                    {percent == null ? detail : `${plural(count, unit)} · ${detail}`}
                  </Typography>
                  {percent != null && (
                    <Box sx={{ mt: 0.75, height: 4, borderRadius: 4, bgcolor: "rgba(120,98,199,0.14)", overflow: "hidden" }}>
                      <Box sx={{ width: `${Math.min(100, percent)}%`, height: "100%", borderRadius: 4, background: "linear-gradient(90deg, #D3B2CF, #7862C7)" }} />
                    </Box>
                  )}
                </Box>
              </ButtonBase>
            );
          })}
        </Stack>
      )}

      {/* Footer: module icons + action (the reference's format icons + "Add file") */}
      <Stack direction="row" spacing={1} sx={{ mt: 2, alignItems: "center" }}>
        {order.map((key) => {
          const { icon: Icon, color, label } = MODULES[key];
          return (
            <Tooltip key={key} title={label}>
              <Box
                className="liquid-glass-icon"
                sx={{
                  width: 30,
                  height: 30,
                  borderRadius: radii.sm,
                  display: "grid",
                  placeItems: "center",
                  color,
                }}
              >
                <Icon sx={{ fontSize: 16 }} />
              </Box>
            </Tooltip>
          );
        })}
        <Box sx={{ flex: 1 }} />
        <Button
          onClick={() => navigate("/explore")}
          startIcon={<ExploreRoundedIcon />}
          className="liquid-glass-button-secondary"
          sx={{
            height: 34,
            px: 1.75,
            borderRadius: radii.pill,
            fontSize: "0.78rem",
            fontWeight: 600,
          }}
        >
          Explore
        </Button>
      </Stack>
    </WidgetCard>
  );
}
