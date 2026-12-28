import { useEffect, useState } from "react";

// Seconds left until `deadline`, corrected for the difference between this
// computer's clock and the server's (so a wrong laptop clock can't add time).
export default function useCountdown(deadline, serverTime) {
  const [remaining, setRemaining] = useState(null);

  useEffect(() => {
    if (!deadline) return undefined;
    const offset = serverTime ? new Date(serverTime).getTime() - Date.now() : 0;
    const end = new Date(deadline).getTime();
    const tick = () => setRemaining(Math.max(0, Math.round((end - (Date.now() + offset)) / 1000)));
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [deadline, serverTime]);

  if (!deadline || remaining === null) return { remaining: null, expired: false };
  return { remaining, expired: remaining === 0 };
}

export function formatClock(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
