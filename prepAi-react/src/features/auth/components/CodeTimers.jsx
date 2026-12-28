import { Button, Stack, Typography } from "@mui/material";
import TimerOutlinedIcon from "@mui/icons-material/TimerOutlined";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";

import { colors } from "../../../theme/tokens";
import useCountdown, { formatClock } from "../../../hooks/useCountdown";

// "Code expires in 09:41" and "Resend code (0:41)". Both follow the server's
// clock, and the server enforces both.
export default function CodeTimers({ request, onResend, sending }) {
  const code = useCountdown(request.codeExpiresAt, request.serverTime);
  const resend = useCountdown(request.resendAt, request.serverTime);
  const waiting = !resend.expired;

  return (
    <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}>
      <Stack direction="row" spacing={0.75} role="timer" sx={{ alignItems: "center", color: code.expired ? colors.warning : colors.textSecondary }}>
        <TimerOutlinedIcon sx={{ fontSize: 18 }} />
        <Typography sx={{ fontSize: "0.98rem" }}>
          {code.expired ? "The code has expired" : `Code expires in ${code.remaining === null ? "10:00" : formatClock(code.remaining)}`}
        </Typography>
      </Stack>
      <Button
        onClick={onResend}
        disabled={waiting || sending}
        startIcon={<RefreshRoundedIcon />}
        sx={{ px: 1.5, color: colors.text, "&.Mui-disabled": { color: colors.textSecondary } }}
      >
        {sending ? "Sending..." : waiting ? `Resend code in ${resend.remaining ?? 60}s` : "Resend code"}
      </Button>
    </Stack>
  );
}
