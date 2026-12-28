import { useNavigate } from "react-router-dom";
import { Box, IconButton, Stack, Tooltip, Typography } from "@mui/material";
import ScheduleRoundedIcon from "@mui/icons-material/ScheduleRounded";
import ReplayRoundedIcon from "@mui/icons-material/ReplayRounded";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";

import { colors, radii } from "../../../theme/tokens";
import { cardIconButtonSx } from "../../../components/ui/styles";
import StripedProgress from "../../../components/ui/StripedProgress";
import { describeActivity, isToday, relativeDay, timeOfDay } from "../utils/activity";

// One saved practice session (the reference's "task card").
export default function ActivityCard({ item }) {
  const navigate = useNavigate();
  const { module } = item;
  const Icon = module.icon;
  const description = describeActivity(item);
  const today = isToday(item.date);

  return (
    <Box
      component="article"
      className="liquid-glass liquid-glass-card liquid-glass-hover"
      sx={{
        p: { xs: 2, sm: 2.5 },
        borderRadius: radii.xl,
      }}
    >
      <Stack direction="row" spacing={2} sx={{ alignItems: "flex-start", justifyContent: "space-between" }}>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          {/* Day + module */}
          <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap", rowGap: 0.5 }}>
            <Box
              sx={{
                width: 9,
                height: 9,
                borderRadius: "50%",
                bgcolor: today ? colors.success : module.color,
                boxShadow: `0 0 0 3px ${today ? "rgba(88,175,143,0.18)" : "rgba(120,98,199,0.12)"}`,
              }}
            />
            <Typography sx={{ fontSize: "0.75rem", fontWeight: 600, color: today ? colors.success : colors.textSecondary }}>
              {relativeDay(item.date)}
            </Typography>
            <Stack
              direction="row"
              spacing={0.5}
              className="liquid-glass-border"
              sx={{
                alignItems: "center",
                px: 1,
                py: 0.25,
                borderRadius: radii.pill,
                color: module.color,
                bgcolor: "rgba(44,30,120,0.135)",
                border: "1px solid rgba(120,98,199,0.08)",
              }}
            >
              <Icon sx={{ fontSize: 13 }} />
              <Typography sx={{ fontSize: "0.7rem", fontWeight: 600 }}>{module.label}</Typography>
            </Stack>
          </Stack>

          {/* Title */}
          <Typography
            component="h3"
            sx={{ mt: 1, fontSize: "1rem", fontWeight: 600, color: colors.text, lineHeight: 1.35 }}
          >
            {item.title}
          </Typography>

          {/* Description */}
          <Typography sx={{ mt: 0.5, fontSize: "0.8rem", color: colors.textSecondary }}>
            <Box component="span" sx={{ color: colors.text, fontWeight: 600 }}>
              Description:{" "}
            </Box>
            {description || `${module.noun} saved to your history`}
          </Typography>
        </Box>

        {/* Actions */}
        <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
          <Tooltip title="Practise again">
            <IconButton
              aria-label={`Practise ${module.label} again`}
              onClick={() => navigate(module.practicePath)}
              className="liquid-glass-button-secondary"
              sx={cardIconButtonSx}
            >
              <ReplayRoundedIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="View history">
            <IconButton
              aria-label={`View ${module.label} history`}
              onClick={() => navigate(module.historyPath)}
              className="liquid-glass-button-secondary"
              sx={cardIconButtonSx}
            >
              <HistoryRoundedIcon />
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>

      {/* Time + score */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={{ xs: 1.25, sm: 3 }}
        sx={{ mt: 2, alignItems: { xs: "stretch", sm: "center" } }}
      >
        <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", flexShrink: 0 }}>
          <ScheduleRoundedIcon sx={{ fontSize: 16, color: colors.highlight }} />
          <Typography sx={{ fontSize: "0.78rem", fontWeight: 600, color: colors.highlightSoft }}>
            {timeOfDay(item.date) || "Time not recorded"}
          </Typography>
        </Stack>

        {item.percent != null ? (
          <Box sx={{ flex: 1, maxWidth: { sm: 360 }, ml: { sm: "auto !important" } }}>
            <StripedProgress value={item.percent} label="Score" color={module.color} />
          </Box>
        ) : (
          <Typography sx={{ ml: { sm: "auto !important" }, fontSize: "0.76rem", color: colors.textMuted }}>
            {module.key === "coding" ? "Attempt saved (not auto-graded)" : "No score recorded"}
          </Typography>
        )}
      </Stack>
    </Box>
  );
}
