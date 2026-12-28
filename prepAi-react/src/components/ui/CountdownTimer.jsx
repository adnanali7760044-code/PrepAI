import { useEffect, useRef } from "react";
import { Chip } from "@mui/material";
import TimerRoundedIcon from "@mui/icons-material/TimerRounded";

import { colors } from "../../theme/tokens";
import useCountdown, { formatClock } from "../../hooks/useCountdown";

// Calls onExpire once when time runs out.
export default function CountdownTimer({ deadline, serverTime, onExpire, label = "Time left" }) {
  const { remaining, expired } = useCountdown(deadline, serverTime);
  const fired = useRef(false);

  useEffect(() => {
    if (expired && !fired.current) {
      fired.current = true;
      onExpire?.();
    }
  }, [expired, onExpire]);

  if (remaining === null) return null;
  const urgent = remaining <= 60;

  return (
    <Chip
      role="timer"
      aria-live={urgent ? "assertive" : "off"}
      icon={<TimerRoundedIcon />}
      label={expired ? "Time's up" : `${label}: ${formatClock(remaining)}`}
      className="liquid-glass-border"
      sx={{
        fontVariantNumeric: "tabular-nums",
        fontWeight: 700,
        fontSize: "1rem",
        bgcolor: urgent ? "rgba(242,161,161,0.14)" : "rgba(120,98,199,0.07)",
        color: urgent ? colors.danger : colors.text,
        "& .MuiChip-icon": { color: urgent ? colors.danger : colors.silver },
      }}
    />
  );
}
