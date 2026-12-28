import { useMemo, useState } from "react";
import { Box, ButtonBase, Stack, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import NorthEastRoundedIcon from "@mui/icons-material/NorthEastRounded";
import TaskAltRoundedIcon from "@mui/icons-material/TaskAltRounded";

import { colors, radii } from "../../../theme/tokens";
import WidgetCard from "../../../components/ui/WidgetCard";

const CHART_HEIGHT = 112;

function monthLabel(key) {
  const [year, month] = key.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString(undefined, { month: "short" });
}

function dayLabel(key) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, { weekday: "short" });
}

// Weekly/monthly bar chart of saved practice sessions.
// Hover, tap or arrow keys select a bar; its count shows in the bubble.
export default function ActivityChartWidget({ activity, onReport, reportDisabled }) {
  const [range, setRange] = useState("monthly");
  const [selected, setSelected] = useState(null);

  const series = useMemo(() => {
    const raw = (range === "monthly" ? activity?.monthly : activity?.daily) || [];
    return raw.map((item) => ({
      ...item,
      label: range === "monthly" ? monthLabel(item.key) : dayLabel(item.key),
    }));
  }, [activity, range]);

  const max = Math.max(1, ...series.map((item) => item.count));
  const total = series.reduce((sum, item) => sum + item.count, 0);
  const activeIndex = selected == null || selected >= series.length ? series.length - 1 : selected;
  const active = series[activeIndex];

  function handleKeyDown(event) {
    if (event.key === "ArrowRight") setSelected(Math.min(activeIndex + 1, series.length - 1));
    if (event.key === "ArrowLeft") setSelected(Math.max(activeIndex - 1, 0));
  }

  return (
    <WidgetCard
      title="Activity"
      action={
        <ButtonBase
          onClick={onReport}
          disabled={reportDisabled}
          aria-label="Download progress report (CSV)"
          className="liquid-glass-button-secondary"
          sx={{
            gap: 1,
            pl: 1.75,
            pr: 0.5,
            height: 38,
            borderRadius: radii.pill,
            fontFamily: "inherit",
            fontSize: "0.76rem",
            fontWeight: 600,
            color: colors.text,
            "&.Mui-disabled": { opacity: 0.5 },
          }}
        >
          Get the report
          <Box
            sx={{
              width: 30,
              height: 30,
              borderRadius: "50%",
              display: "grid",
              placeItems: "center",
              color: "#FFFFFF",
              background: colors.accent,
              boxShadow: "0 6px 14px -4px rgba(120,98,199,0.4)",
            }}
          >
            <NorthEastRoundedIcon sx={{ fontSize: 16 }} />
          </Box>
        </ButtonBase>
      }
    >
      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", mt: -1, mb: 2 }}>
        <Stack direction="row" spacing={0.6} sx={{ alignItems: "center" }}>
          <TaskAltRoundedIcon sx={{ fontSize: 15, color: colors.success }} />
          <Typography sx={{ fontSize: "0.76rem", color: colors.textSecondary }}>
            {total} sessions {range === "monthly" ? "in 6 months" : "this week"}
          </Typography>
        </Stack>

        <ToggleButtonGroup
          exclusive
          size="small"
          value={range}
          onChange={(_, value) => {
            if (value) {
              setRange(value);
              setSelected(null);
            }
          }}
          aria-label="Chart range"
          sx={{
            "& .MuiToggleButton-root": {
              px: 1.25,
              py: 0.25,
              fontSize: "0.7rem",
              fontWeight: 600,
              textTransform: "none",
              color: colors.textSecondary,
              border: `1px solid ${colors.border}`,
              "&.Mui-selected": { color: "#FFFFFF", bgcolor: colors.accent },
            },
          }}
        >
          <ToggleButton value="daily">Week</ToggleButton>
          <ToggleButton value="monthly">Month</ToggleButton>
        </ToggleButtonGroup>
      </Stack>

      {series.length === 0 ? (
        <Typography sx={{ py: 4, textAlign: "center", fontSize: "0.82rem", color: colors.textSecondary }}>
          Activity data is not available yet.
        </Typography>
      ) : (
        <Box
          role="group"
          aria-label={`Sessions per ${range === "monthly" ? "month" : "day"}`}
          onKeyDown={handleKeyDown}
          sx={{
            display: "grid",
            gridTemplateColumns: `repeat(${series.length}, minmax(0, 1fr))`,
            gap: { xs: 0.75, sm: 1 },
            alignItems: "end",
            pt: 4,
          }}
        >
          {series.map((item, index) => {
            const isActive = index === activeIndex;
            const height = Math.max(8, Math.round((item.count / max) * CHART_HEIGHT));

            return (
              <ButtonBase
                key={item.key}
                onMouseEnter={() => setSelected(index)}
                onFocus={() => setSelected(index)}
                onClick={() => setSelected(index)}
                aria-label={`${item.label}: ${item.count} sessions`}
                aria-pressed={isActive}
                tabIndex={isActive ? 0 : -1}
                sx={{
                  flexDirection: "column",
                  justifyContent: "flex-end",
                  gap: 1,
                  height: CHART_HEIGHT + 26,
                  fontFamily: "inherit",
                  borderRadius: radii.sm,
                }}
              >
                <Box sx={{ position: "relative", width: "100%", maxWidth: 30, height }}>
                  {isActive && (
                    <Box
                      sx={{
                        position: "absolute",
                        bottom: "100%",
                        left: "50%",
                        transform: "translate(-50%, -8px)",
                        px: 1,
                        py: 0.25,
                        borderRadius: radii.pill,
                        whiteSpace: "nowrap",
                        fontSize: "0.7rem",
                        fontWeight: 500,
                        color: "#FFFFFF",
                        background: colors.accent,
                        boxShadow: "0 6px 14px -4px rgba(120,98,199,0.4)",
                      }}
                    >
                      {item.count}
                    </Box>
                  )}
                  <Box
                    sx={{
                      width: "100%",
                      height: "100%",
                      borderRadius: "8px",
                      transition: "all 0.25s ease",
                      background: isActive
                        ? "linear-gradient(180deg, #9488D6 0%, #7862C7 100%)"
                        : "linear-gradient(180deg, rgba(120,98,199,0.38) 0%, rgba(120,98,199,0.12) 100%)",
                      backgroundImage: isActive
                        ? "repeating-linear-gradient(-55deg, rgba(120,98,199,0.35) 0 4px, rgba(120,98,199,0) 4px 9px), linear-gradient(180deg, #9488D6 0%, #7862C7 100%)"
                        : "repeating-linear-gradient(-55deg, rgba(120,98,199,0.08) 0 4px, rgba(120,98,199,0) 4px 9px), linear-gradient(180deg, rgba(120,98,199,0.38) 0%, rgba(120,98,199,0.12) 100%)",
                      boxShadow: isActive ? "0 0 18px rgba(120,98,199,0.4)" : "none",
                    }}
                  />
                </Box>
                <Typography
                  component="span"
                  sx={{ fontSize: "0.7rem", fontWeight: isActive ? 700 : 500, color: isActive ? colors.text : colors.textMuted }}
                >
                  {item.label}
                </Typography>
              </ButtonBase>
            );
          })}
        </Box>
      )}

      {active && (
        <Typography sx={{ mt: 1.5, fontSize: "0.74rem", color: colors.textSecondary, textAlign: "center" }} aria-live="polite">
          {active.count} {active.count === 1 ? "session" : "sessions"} in {active.label}
          {total ? ` · ${Math.round((active.count / total) * 100)}% of this period` : ""}
        </Typography>
      )}
    </WidgetCard>
  );
}
