import { useEffect, useState } from "react";
import { Link as RouterLink, useSearchParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Grid,
  Stack,
  Typography,
} from "@mui/material";
import CodeRoundedIcon from "@mui/icons-material/CodeRounded";
import TranslateRoundedIcon from "@mui/icons-material/TranslateRounded";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import SpeedRoundedIcon from "@mui/icons-material/SpeedRounded";
import FormatListNumberedRoundedIcon from "@mui/icons-material/FormatListNumberedRounded";
import TimerRoundedIcon from "@mui/icons-material/TimerRounded";
import ExtensionRoundedIcon from "@mui/icons-material/ExtensionRounded";
import SchoolRoundedIcon from "@mui/icons-material/SchoolRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import VerifiedRoundedIcon from "@mui/icons-material/VerifiedRounded";
import ScienceRoundedIcon from "@mui/icons-material/ScienceRounded";

import ModuleHeader from "../../../components/ui/ModuleHeader";
import GlassSelect from "../../../components/ui/GlassSelect";
import { modules } from "../../../components/layout/navConfig";
import usePracticeOptions, { formatMinutes } from "../../../hooks/usePracticeOptions";
import { useAuth } from "../../auth/context/authContext";
import { codingService, useCodingPractice } from "../coding";
import { colors } from "../../../theme/tokens";

const DIFFICULTY_TONE = { Easy: colors.success, Medium: colors.warning, Hard: colors.danger };

function DifficultyChip({ value }) {
  return (
    <Chip
      size="small"
      label={value}
      sx={{
        fontWeight: 700,
        fontSize: "0.9rem",
        bgcolor: "rgba(120,98,199,0.06)",
        color: DIFFICULTY_TONE[value] || colors.text,
        border: `1px solid ${colors.border}`,
      }}
    />
  );
}

function ProblemCard({ problem }) {
  return (
    <Box
      className="liquid-glass liquid-glass-card liquid-glass-hover"
      sx={{ borderRadius: "22px", p: { xs: 2.25, sm: 2.75 }, height: "100%", display: "flex", flexDirection: "column" }}
    >
      <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 1.25, flexWrap: "wrap", rowGap: 1 }}>
        <Typography sx={{ color: colors.textMuted, fontWeight: 700, fontSize: "0.95rem" }}>
          Problem {problem.questionNumber}
        </Typography>
        <DifficultyChip value={problem.difficulty} />
        {problem.source === "bank" ? (
          <Chip size="small" icon={<VerifiedRoundedIcon />} label="Question bank" sx={{ bgcolor: "rgba(120,98,199,0.05)", color: colors.textSecondary }} />
        ) : (
          <Chip size="small" icon={<AutoAwesomeRoundedIcon />} label={problem.verified ? "AI - verified tests" : "AI generated"} sx={{ bgcolor: "rgba(120,98,199,0.05)", color: colors.textSecondary }} />
        )}
      </Stack>
      <Typography component="h3" sx={{ fontSize: "1.55rem", fontWeight: 600, lineHeight: 1.15 }}>
        {problem.title}
      </Typography>
      <Typography
        sx={{
          mt: 1,
          color: colors.textSecondary,
          fontSize: "1.02rem",
          display: "-webkit-box",
          WebkitLineClamp: 3,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
          flex: 1,
        }}
      >
        {problem.problemStatement}
      </Typography>
      <Stack direction="row" spacing={1.5} sx={{ mt: 2, alignItems: "center", justifyContent: "space-between" }}>
        <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", color: colors.textMuted }}>
          <ScienceRoundedIcon sx={{ fontSize: 17 }} />
          <Typography sx={{ fontSize: "0.95rem" }}>
            {problem.totalTestCount ? `${problem.totalTestCount} test cases` : "No test cases"}
          </Typography>
        </Stack>
        <Button
          component={RouterLink}
          to={`/coding/problem/${problem._id}`}
          className="liquid-glass-button"
          endIcon={<ArrowForwardRoundedIcon />}
          sx={{ px: 2 }}
        >
          Open editor
        </Button>
      </Stack>
    </Box>
  );
}

export default function Coding() {
  const [searchParams] = useSearchParams();
  const { preferences } = useAuth();
  const options = usePracticeOptions();

  const { form, problems, loading, error, notices, setField, handleGenerate } = useCodingPractice(
    searchParams.get("batchId") || "",
    preferences
      ? {
          language: preferences.language,
          difficulty: preferences.difficulty,
          numberOfProblems: preferences.codingQuestions,
          mode: preferences.practiceMode,
          timeLimit: preferences.timeLimit,
        }
      : {}
  );

  const [caps, setCaps] = useState(null);
  useEffect(() => {
    let active = true;
    codingService
      .getCapabilities()
      .then((data) => active && setCaps(data))
      .catch(() => active && setCaps(null));
    return () => {
      active = false;
    };
  }, []);

  const languages = options.coding.languages;
  const facts = [
    "Python, C, C++, Java, JavaScript",
    caps?.execution ? "Code runs in a secure sandbox" : caps ? "Code execution not set up" : null,
    caps?.ai ? "AI problems + verified question bank" : caps ? "Verified question bank" : null,
  ].filter(Boolean);

  return (
    <Box sx={{ maxWidth: 1280, mx: "auto", px: { xs: 2, sm: 3 } }}>
      <ModuleHeader
        module={modules.coding}
        eyebrow="Learning module"
        title="Coding Practice"
        facts={facts}
        actions={
          <Button
            component={RouterLink}
            to="/coding/history"
            className="liquid-glass-button-secondary"
            startIcon={<HistoryRoundedIcon />}
            sx={{ px: 2.25 }}
          >
            Coding history
          </Button>
        }
      />

      {caps && !caps.execution && (
        <Alert severity="info" sx={{ mb: 2.5, borderRadius: "16px" }}>
          Code execution isn't set up on this server yet, so Run and Submit can't execute code. You can still read problems,
          write solutions and save attempts. (Admins: add a Judge0 URL to the backend .env file.)
        </Alert>
      )}

      {/* Session setup */}
      <Box
        component="form"
        onSubmit={handleGenerate}
        className="liquid-glass liquid-glass-card"
        sx={{ borderRadius: "26px", p: { xs: 2.5, sm: 3.5 }, mb: 3 }}
        aria-labelledby="coding-setup-title"
      >
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ justifyContent: "space-between", mb: 2.5 }}>
          <Box>
            <Typography id="coding-setup-title" component="h2" sx={{ fontSize: "1.9rem", fontWeight: 600, lineHeight: 1.1 }}>
              Set up your session
            </Typography>
            <Typography sx={{ color: colors.textSecondary, fontSize: "1.05rem" }}>
              Every choice changes the problems you get, the timer and how solutions unlock.
            </Typography>
          </Box>
        </Stack>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <GlassSelect label="Programming language" icon={TranslateRoundedIcon} value={form.language} onChange={(v) => setField("language", v)} options={languages} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <GlassSelect label="Topic" icon={CategoryRoundedIcon} value={form.topic} onChange={(v) => setField("topic", v)} options={options.coding.topics} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <GlassSelect label="Difficulty" icon={SpeedRoundedIcon} value={form.difficulty} onChange={(v) => setField("difficulty", v)} options={options.difficulties} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <GlassSelect
              label="Number of questions"
              icon={FormatListNumberedRoundedIcon}
              value={form.numberOfProblems}
              onChange={(v) => setField("numberOfProblems", Number(v))}
              options={options.coding.counts.map((value) => ({ value, label: `${value} question${value === 1 ? "" : "s"}` }))}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <GlassSelect
              label="Time limit"
              icon={TimerRoundedIcon}
              value={form.timeLimit}
              onChange={(v) => setField("timeLimit", Number(v))}
              options={options.timeLimits.map((value) => ({ value, label: formatMinutes(value) }))}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <GlassSelect label="Problem category" icon={ExtensionRoundedIcon} value={form.category} onChange={(v) => setField("category", v)} options={options.coding.categories} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <GlassSelect
              label="Mode"
              icon={SchoolRoundedIcon}
              value={form.mode}
              onChange={(v) => setField("mode", v)}
              options={[
                { value: "practice", label: "Practice", description: "Hints, run anytime, solution available" },
                { value: "test", label: "Assessment", description: "Solution unlocks after submit; timer is enforced" },
              ]}
            />
          </Grid>
        </Grid>

        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mt: 3, alignItems: { sm: "center" } }}>
          <Button
            type="submit"
            className="liquid-glass-button"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <CodeRoundedIcon />}
            sx={{ px: 3, py: 1.3, fontSize: "1.08rem" }}
          >
            {loading ? "Preparing problems..." : "Generate problems"}
          </Button>
          <Typography sx={{ color: colors.textMuted, fontSize: "0.98rem" }}>
            {form.numberOfProblems} {form.difficulty.toLowerCase()} {form.topic} problem{form.numberOfProblems === 1 ? "" : "s"} in {form.language},{" "}
            {form.mode === "test" ? "assessment" : "practice"} mode, {formatMinutes(form.timeLimit).toLowerCase()}.
          </Typography>
        </Stack>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2.5, borderRadius: "16px" }}>
          {error}
        </Alert>
      )}
      {notices.map((notice) => (
        <Alert key={notice} severity="info" sx={{ mb: 1.5, borderRadius: "16px" }}>
          {notice}
        </Alert>
      ))}

      {problems.length > 0 && (
        <Box component="section" aria-labelledby="problem-set-title" sx={{ mt: 1 }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: "baseline", mb: 2, flexWrap: "wrap" }}>
            <Typography id="problem-set-title" component="h2" sx={{ fontSize: "2rem", fontWeight: 600 }}>
              Your problem set
            </Typography>
            <Typography sx={{ color: colors.textSecondary, fontSize: "1.05rem" }}>
              {problems.length} problem{problems.length === 1 ? "" : "s"}, {problems[0].language}
              {problems[0].mode === "test" ? ", assessment mode" : ""}
              {problems[0].timeLimit ? `, ${problems[0].timeLimit}-minute limit` : ""}
            </Typography>
          </Stack>
          <Grid container spacing={2.25}>
            {problems.map((problem) => (
              <Grid key={problem._id} size={{ xs: 12, md: 6, xl: 4 }}>
                <ProblemCard problem={problem} />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Box>
  );
}
