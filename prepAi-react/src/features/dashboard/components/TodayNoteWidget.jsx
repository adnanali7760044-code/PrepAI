import { useState } from "react";
import { Box, Button, IconButton, InputBase, Stack, Tooltip, Typography } from "@mui/material";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import ScheduleRoundedIcon from "@mui/icons-material/ScheduleRounded";
import TaskAltRoundedIcon from "@mui/icons-material/TaskAltRounded";

import { colors, radii } from "../../../theme/tokens";
import WidgetCard from "../../../components/ui/WidgetCard";
import useLocalStorage from "../../../hooks/useLocalStorage";

// Local date (not UTC), so "today" flips at the user's own midnight.
const todayKey = () => {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
};

function timeAgo(timestamp) {
  if (!timestamp) return "";
  const minutes = Math.round((Date.now() - timestamp) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? "yesterday" : `${days} days ago`;
}

const smallIconSx = {
  width: 30,
  height: 30,
  color: colors.textSecondary,
  "&:hover": { color: colors.text, bgcolor: "rgba(120,98,199,0.12)" },
  "& svg": { fontSize: 16 },
};

// "Today note": the user's own note for today (saved in this browser),
// or the top study-plan recommendation when no note exists.
export default function TodayNoteWidget({ userId, plan }) {
  const storageKey = `prepai.todayNote.${userId || "guest"}`;
  const [note, setNote] = useLocalStorage(storageKey, null); // { text, updatedAt, doneOn }
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  const suggestion = plan?.recommendations?.[0];
  const hasNote = Boolean(note?.text);
  const doneToday = note?.doneOn === todayKey();

  function startEditing() {
    setDraft(note?.text || (suggestion ? `${suggestion.topic}: ${suggestion.action || ""}`.trim() : ""));
    setEditing(true);
  }

  function save() {
    const text = draft.trim();
    setNote(text ? { text, updatedAt: Date.now(), doneOn: null } : null);
    setEditing(false);
  }

  return (
    <WidgetCard
      glow
      title="Today note"
      action={
        !editing && (
          <Tooltip title={hasNote ? "Edit note" : "Write a note"}>
            <IconButton
              aria-label={hasNote ? "Edit today's note" : "Write today's note"}
              onClick={startEditing}
              className="liquid-glass-button-secondary"
              sx={{ width: 36, height: 36, color: colors.text }}
            >
              <EditRoundedIcon sx={{ fontSize: 17 }} />
            </IconButton>
          </Tooltip>
        )
      }
    >
      {editing ? (
        <Box>
          <InputBase
            autoFocus
            multiline
            minRows={3}
            maxRows={6}
            fullWidth
            value={draft}
            onChange={(event) => setDraft(event.target.value.slice(0, 280))}
            placeholder="What will you practise today?"
            inputProps={{ "aria-label": "Today's note" }}
            className="liquid-glass-input"
            sx={{
              p: 1.5,
              fontSize: "0.85rem",
              color: colors.text,
              borderRadius: radii.md,
              border: `1px solid ${colors.borderAccent}`,
            }}
          />
          <Stack direction="row" spacing={1} sx={{ mt: 1.5, justifyContent: "flex-end" }}>
            <Button size="small" onClick={() => setEditing(false)} sx={{ color: colors.textSecondary }}>
              Cancel
            </Button>
            <Button size="small" className="liquid-glass-button" onClick={save} sx={{ borderRadius: radii.pill, px: 2 }}>
              Save note
            </Button>
          </Stack>
        </Box>
      ) : (
        <>
          <Box sx={{ pl: 1.5, borderLeft: `2px solid ${colors.highlight}` }}>
            {hasNote ? (
              <Typography sx={{ fontSize: "0.84rem", lineHeight: 1.6, color: colors.textSecondary, whiteSpace: "pre-wrap" }}>
                {note.text}
              </Typography>
            ) : suggestion ? (
              <Typography sx={{ fontSize: "0.84rem", lineHeight: 1.6, color: colors.textSecondary }}>
                From your study plan:{" "}
                <Box component="span" sx={{ color: colors.text, fontWeight: 600 }}>
                  {suggestion.topic}
                </Box>
                {suggestion.action ? ` - ${suggestion.action}` : ""}
              </Typography>
            ) : (
              <Typography sx={{ fontSize: "0.84rem", lineHeight: 1.6, color: colors.textSecondary }}>
                No note for today yet. Tap the pen to plan your practice, or generate an AI study plan.
              </Typography>
            )}
          </Box>

          <Stack direction="row" spacing={1} sx={{ mt: 2, alignItems: "center", flexWrap: "wrap", rowGap: 1 }}>
            <Stack direction="row" spacing={0.6} sx={{ alignItems: "center", mr: "auto" }}>
              <ScheduleRoundedIcon sx={{ fontSize: 16, color: colors.highlight }} />
              <Typography sx={{ fontSize: "0.76rem", fontWeight: 600, color: colors.text }}>
                {hasNote ? timeAgo(note.updatedAt) : suggestion?.duration || "Today"}
              </Typography>
            </Stack>

            {hasNote && (
              <>
                <Button
                  size="small"
                  onClick={() => setNote({ ...note, doneOn: doneToday ? null : todayKey() })}
                  startIcon={doneToday ? <TaskAltRoundedIcon /> : <CheckRoundedIcon />}
                  aria-pressed={doneToday}
                  sx={{
                    height: 32,
                    px: 1.5,
                    borderRadius: radii.pill,
                    fontSize: "0.76rem",
                    fontWeight: 600,
                    color: doneToday ? "#FFFFFF" : colors.text,
                    bgcolor: doneToday ? colors.success : "rgba(44,30,120,0.15)",
                    border: `1px solid ${doneToday ? colors.success : "rgba(120,98,199,0.14)"}`,
                    "&:hover": { bgcolor: doneToday ? "#306451" : "rgba(44,30,120,0.225)" },
                  }}
                >
                  {doneToday ? "Done today" : "I'm on it"}
                </Button>
                <Tooltip title="Clear note">
                  <IconButton aria-label="Clear today's note" onClick={() => setNote(null)} sx={smallIconSx}>
                    <CloseRoundedIcon />
                  </IconButton>
                </Tooltip>
              </>
            )}
          </Stack>
        </>
      )}
    </WidgetCard>
  );
}
