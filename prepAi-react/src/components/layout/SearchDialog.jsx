import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, ButtonBase, Dialog, InputBase, Stack, Typography } from "@mui/material";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import KeyboardReturnRoundedIcon from "@mui/icons-material/KeyboardReturnRounded";

import { colors, radii } from "../../theme/tokens";
import { searchTargets } from "./navConfig";

// Quick-jump search over PrepAI pages. Opens with the top-bar search button
// or Ctrl/Cmd + K. Arrow keys move, Enter opens.
export default function SearchDialog({ open, onClose, isAuthenticated }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);

  // The dialog's focus trap grabs focus when it opens; move it to the input
  // right after, so the user can type immediately.
  useEffect(() => {
    if (!open) return undefined;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 50);
    return () => window.clearTimeout(timer);
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return searchTargets;
    return searchTargets.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q)
    );
  }, [query]);

  function close() {
    setQuery("");
    setActiveIndex(0);
    onClose();
  }

  function go(item) {
    close();
    navigate(item.path);
  }

  function handleKeyDown(event) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (event.key === "Enter" && results[activeIndex]) {
      event.preventDefault();
      go(results[activeIndex]);
    }
  }

  return (
    <Dialog
      open={open}
      onClose={close}
      fullWidth
      maxWidth="sm"
      slotProps={{ paper: { className: "liquid-glass liquid-glass-strong" } }}
      sx={{
        "& .MuiDialog-container": { alignItems: "flex-start" },
        "& .MuiDialog-paper": {
          mt: { xs: 8, sm: 12 },
          mx: 2,
          width: "calc(100% - 32px)",
          borderRadius: radii.xl,
          overflow: "hidden",
        },
      }}
    >
      <Stack
        direction="row"
        spacing={1.5}
        sx={{ alignItems: "center", px: 2.5, py: 2, borderBottom: `1px solid ${colors.border}` }}
      >
        <SearchRoundedIcon sx={{ color: colors.textSecondary }} />
        <InputBase
          inputRef={inputRef}
          autoFocus
          fullWidth
          placeholder="Search pages: aptitude, coding, interview..."
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={handleKeyDown}
          inputProps={{ "aria-label": "Search PrepAI" }}
          sx={{ fontSize: "1rem", color: colors.text }}
        />
        <Box
          component="kbd"
          sx={{
            px: 0.8,
            py: 0.2,
            borderRadius: "6px",
            fontSize: "0.7rem",
            fontFamily: "inherit",
            color: colors.textSecondary,
            border: `1px solid ${colors.borderStrong}`,
          }}
        >
          Esc
        </Box>
      </Stack>

      <Box role="listbox" aria-label="Search results" sx={{ maxHeight: 380, overflowY: "auto", p: 1 }}>
        {results.length === 0 && (
          <Typography sx={{ p: 3, textAlign: "center", color: colors.textSecondary }}>
            No pages match "{query}".
          </Typography>
        )}

        {results.map((item, index) => {
          const Icon = item.icon;
          const active = index === activeIndex;
          const locked = item.auth && !isAuthenticated;

          return (
            <ButtonBase
              key={item.path}
              role="option"
              aria-selected={active}
              onClick={() => go(item)}
              onMouseEnter={() => setActiveIndex(index)}
              sx={{
                width: "100%",
                justifyContent: "flex-start",
                gap: 1.5,
                px: 1.5,
                py: 1.2,
                borderRadius: radii.md,
                textAlign: "left",
                fontFamily: "inherit",
                bgcolor: active ? "rgba(120,98,199,0.2)" : "transparent",
                boxShadow: active ? "inset 0 1px 0 rgba(120,98,199,0.08), inset 0 0 0 1px rgba(120,98,199,0.25)" : "none",
                transition: "background-color 0.15s ease",
              }}
            >
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: radii.sm,
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                  color: active ? "#FFFFFF" : colors.highlightSoft,
                  bgcolor: active ? colors.accent : "rgba(120,98,199,0.12)",
                }}
              >
                <Icon sx={{ fontSize: 19 }} />
              </Box>

              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontSize: "0.92rem", fontWeight: 600, color: colors.text }}>
                  {item.label}
                </Typography>
                <Typography sx={{ fontSize: "0.78rem", color: colors.textSecondary }}>
                  {locked ? "Log in to open" : item.hint}
                </Typography>
              </Box>

              {locked ? (
                <LockRoundedIcon sx={{ fontSize: 17, color: colors.textMuted }} />
              ) : (
                active && <KeyboardReturnRoundedIcon sx={{ fontSize: 17, color: colors.textSecondary }} />
              )}
            </ButtonBase>
          );
        })}
      </Box>
    </Dialog>
  );
}
