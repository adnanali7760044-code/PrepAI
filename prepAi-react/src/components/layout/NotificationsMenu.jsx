import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Badge,
  Box,
  Button,
  ButtonBase,
  CircularProgress,
  IconButton,
  Popover,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import NotificationsRoundedIcon from "@mui/icons-material/NotificationsRounded";
import NotificationsNoneRoundedIcon from "@mui/icons-material/NotificationsNoneRounded";

import { colors, radii } from "../../theme/tokens";
import useDashboardData from "../../features/dashboard/hooks/useDashboardData";
import { flattenActivity, relativeDay, timeOfDay } from "../../features/dashboard/utils/activity";
import { roundIconButtonSx } from "../ui/styles";

const SEEN_KEY = "prepai.notifications.seenAt";

function readSeenAt() {
  try {
    return Number(window.localStorage.getItem(SEEN_KEY)) || 0;
  } catch {
    return 0;
  }
}

function writeSeenAt(value) {
  try {
    window.localStorage.setItem(SEEN_KEY, String(value));
  } catch {
    // Storage can be unavailable (private mode); the badge just won't persist.
  }
}

// Notifications are built from the user's real saved activity
// (/api/dashboard). Nothing here is invented.
export default function NotificationsMenu({ isAuthenticated }) {
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const [seenAt, setSeenAt] = useState(readSeenAt);
  const { analytics, loading, error } = useDashboardData({ enabled: isAuthenticated });

  const items = useMemo(() => flattenActivity(analytics).slice(0, 6), [analytics]);
  const unread = items.filter((item) => item.date && item.date.getTime() > seenAt).length;

  function open(event) {
    setAnchorEl(event.currentTarget);
    // Saved now so a reload won't show these as new again. The "new" dots
    // stay visible while the panel is open and clear when it closes.
    writeSeenAt(Date.now());
  }

  function close() {
    setAnchorEl(null);
    setSeenAt(readSeenAt());
  }

  return (
    <>
      <Tooltip title="Notifications">
        <IconButton
          aria-label={unread ? `Notifications, ${unread} new` : "Notifications"}
          onClick={open}
          className="liquid-glass-button-secondary"
          sx={roundIconButtonSx}
        >
          <Badge
            color="error"
            variant="dot"
            invisible={!unread}
            overlap="circular"
          >
            <NotificationsRoundedIcon sx={{ fontSize: 21 }} />
          </Badge>
        </IconButton>
      </Tooltip>

      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={close}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{ paper: { className: "liquid-glass liquid-glass-strong" } }}
        sx={{
          "& .MuiPopover-paper": {
            mt: "12px",
            width: 360,
            maxWidth: "calc(100vw - 32px)",
            borderRadius: radii.xl,
          },
        }}
      >
        <Box sx={{ px: 2.5, pt: 2.25, pb: 1.5, borderBottom: `1px solid ${colors.border}` }}>
          <Typography sx={{ fontWeight: 500, fontSize: "1rem", color: colors.text }}>
            Notifications
          </Typography>
          <Typography sx={{ fontSize: "0.78rem", color: colors.textSecondary }}>
            Your latest saved practice activity
          </Typography>
        </Box>

        <Box sx={{ p: 1, maxHeight: 380, overflowY: "auto" }}>
          {!isAuthenticated && (
            <Box sx={{ p: 3, textAlign: "center" }}>
              <Typography sx={{ color: colors.textSecondary, fontSize: "0.88rem", mb: 2 }}>
                Log in to see updates about your practice.
              </Typography>
              <Button
                variant="contained"
                size="small"
                onClick={() => {
                  close();
                  navigate("/login");
                }}
              >
                Log in
              </Button>
            </Box>
          )}

          {isAuthenticated && loading && (
            <Box sx={{ p: 4, display: "grid", placeItems: "center" }}>
              <CircularProgress size={26} />
            </Box>
          )}

          {isAuthenticated && !loading && error && (
            <Typography sx={{ p: 3, color: colors.danger, fontSize: "0.85rem", textAlign: "center" }}>
              {error}
            </Typography>
          )}

          {isAuthenticated && !loading && !error && items.length === 0 && (
            <Stack sx={{ alignItems: "center", p: 4, gap: 1 }}>
              <NotificationsNoneRoundedIcon sx={{ fontSize: 36, color: colors.textMuted }} />
              <Typography sx={{ color: colors.textSecondary, fontSize: "0.88rem", textAlign: "center" }}>
                No activity yet. Finish a quiz, coding problem or interview and it will show up here.
              </Typography>
            </Stack>
          )}

          {isAuthenticated &&
            !loading &&
            items.map((item) => {
              const Icon = item.module.icon;
              const isNew = item.date && item.date.getTime() > seenAt;

              return (
                <ButtonBase
                  key={item.id}
                  onClick={() => {
                    close();
                    navigate(item.module.historyPath);
                  }}
                  sx={{
                    width: "100%",
                    justifyContent: "flex-start",
                    alignItems: "flex-start",
                    gap: 1.5,
                    p: 1.5,
                    borderRadius: radii.md,
                    textAlign: "left",
                    fontFamily: "inherit",
                    transition: "background-color 0.2s ease",
                    "&:hover": { bgcolor: "rgba(120,98,199,0.06)" },
                  }}
                >
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      flexShrink: 0,
                      display: "grid",
                      placeItems: "center",
                      color: item.module.color,
                      bgcolor: "rgba(120,98,199,0.1)",
                    }}
                  >
                    <Icon sx={{ fontSize: 18 }} />
                  </Box>

                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontSize: "0.85rem", fontWeight: 600, color: colors.text }}>
                      {item.module.noun} completed
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: "0.8rem",
                        color: colors.textSecondary,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {item.title}
                      {item.percent != null ? ` · ${item.percent}%` : ""}
                    </Typography>
                    <Typography sx={{ mt: 0.3, fontSize: "0.72rem", color: colors.textMuted }}>
                      {relativeDay(item.date)} {timeOfDay(item.date)}
                    </Typography>
                  </Box>

                  {isNew && (
                    <Box
                      aria-label="New"
                      sx={{ mt: 0.75, width: 8, height: 8, borderRadius: "50%", bgcolor: colors.highlight, flexShrink: 0 }}
                    />
                  )}
                </ButtonBase>
              );
            })}
        </Box>
      </Popover>
    </>
  );
}
