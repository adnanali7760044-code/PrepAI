import { Link as RouterLink } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  FormControlLabel,
  Grid,
  Snackbar,
  Stack,
  Switch,
  Typography,
} from "@mui/material";
import CodeRoundedIcon from "@mui/icons-material/CodeRounded";
import SpeedRoundedIcon from "@mui/icons-material/SpeedRounded";
import SchoolRoundedIcon from "@mui/icons-material/SchoolRounded";
import TimerRoundedIcon from "@mui/icons-material/TimerRounded";
import FormatListNumberedRoundedIcon from "@mui/icons-material/FormatListNumberedRounded";
import RecordVoiceOverRoundedIcon from "@mui/icons-material/RecordVoiceOverRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import RemoveCircleOutlineRoundedIcon from "@mui/icons-material/RemoveCircleOutlineRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import RestartAltRoundedIcon from "@mui/icons-material/RestartAltRounded";

import ModuleHeader from "../../../components/ui/ModuleHeader";
import GlassSelect from "../../../components/ui/GlassSelect";
import { modules } from "../../../components/layout/navConfig";
import { useAuth } from "../../auth/context/authContext";
import { getServiceStatus } from "../../auth/services/authService";
import usePracticeOptions, { formatMinutes } from "../../../hooks/usePracticeOptions";
import { colors } from "../../../theme/tokens";

const DEFAULTS = {
  language: "Python",
  difficulty: "Medium",
  modules: ["aptitude", "coding", "technical", "hr"],
  practiceMode: "practice",
  aptitudeQuestions: 10,
  codingQuestions: 3,
  timeLimit: 0,
  interviewDuration: 20,
  showHints: true,
  reduceMotion: false,
};

const MODULE_ICONS = {
  aptitude: modules.aptitude.icon,
  coding: modules.coding.icon,
  technical: modules.technical.icon,
  hr: modules.hr.icon,
};

function Section({ title, description, children }) {
  return (
    <Box className="liquid-glass liquid-glass-card" sx={{ borderRadius: "24px", p: { xs: 2.5, sm: 3.5 } }}>
      <Typography component="h2" sx={{ fontSize: "1.7rem", fontWeight: 600, lineHeight: 1.1 }}>
        {title}
      </Typography>
      {description && (
        <Typography sx={{ mt: 0.5, mb: 2.5, color: colors.textSecondary, fontSize: "1.05rem" }}>{description}</Typography>
      )}
      {children}
    </Box>
  );
}

function ServiceRow({ label, enabled, detail }) {
  return (
    <Stack direction="row" spacing={1.25} sx={{ alignItems: "flex-start", py: 0.75 }}>
      {enabled ? (
        <CheckCircleRoundedIcon sx={{ color: colors.success, fontSize: 20, mt: "3px" }} />
      ) : (
        <RemoveCircleOutlineRoundedIcon sx={{ color: colors.textMuted, fontSize: 20, mt: "3px" }} />
      )}
      <Box>
        <Typography sx={{ fontWeight: 700, fontSize: "1.05rem" }}>
          {label}: {enabled ? "available" : "not set up"}
        </Typography>
        {detail && <Typography sx={{ fontSize: "0.95rem", color: colors.textSecondary }}>{detail}</Typography>}
      </Box>
    </Stack>
  );
}

export default function Settings() {
  const { user, preferences, updatePreferences } = useAuth();
  const options = usePracticeOptions();

  const saved = useMemo(() => ({ ...DEFAULTS, ...(preferences || {}) }), [preferences]);
  const [draft, setDraft] = useState(saved);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [services, setServices] = useState(null);

  // Pick up the saved values once they load (or after saving).
  useEffect(() => {
    const timer = setTimeout(() => setDraft(saved), 0);
    return () => clearTimeout(timer);
  }, [saved]);

  useEffect(() => {
    let active = true;
    getServiceStatus()
      .then((data) => active && setServices(data.services))
      .catch(() => active && setServices(null));
    return () => {
      active = false;
    };
  }, []);

  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const set = (key) => (value) => setDraft((current) => ({ ...current, [key]: value }));

  function toggleModule(value) {
    setDraft((current) => {
      const has = current.modules.includes(value);
      const next = has ? current.modules.filter((item) => item !== value) : [...current.modules, value];
      return { ...current, modules: next.length ? next : current.modules };
    });
  }

  async function handleSave() {
    setSaving(true);
    try {
      await updatePreferences(draft);
      setToast({ severity: "success", text: "Preferences saved. Every module will start with these choices." });
    } catch (error) {
      setToast({ severity: "error", text: error.message || "Couldn't save your preferences." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Box sx={{ maxWidth: 1180, mx: "auto", px: { xs: 2, sm: 3 } }}>
      <ModuleHeader
        module={modules.settings}
        eyebrow="Personalise PrepAI"
        facts={["Saved to your account", "Used as defaults in every module"]}
        actions={
          <>
            <Button
              className="liquid-glass-button"
              startIcon={<SaveRoundedIcon />}
              onClick={handleSave}
              disabled={!dirty || saving}
              sx={{ px: 2.5 }}
            >
              {saving ? "Saving..." : dirty ? "Save preferences" : "Saved"}
            </Button>
            <Button
              className="liquid-glass-button-secondary"
              startIcon={<RestartAltRoundedIcon />}
              onClick={() => setDraft(DEFAULTS)}
              sx={{ px: 2.5 }}
            >
              Reset to defaults
            </Button>
          </>
        }
      />

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Stack spacing={2.5}>
            <Section title="Learning defaults" description="Every practice setup starts with these choices. You can still change them each time.">
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <GlassSelect
                    label="Preferred programming language"
                    icon={CodeRoundedIcon}
                    value={draft.language}
                    onChange={set("language")}
                    options={options.coding.languages}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <GlassSelect
                    label="Learning difficulty"
                    icon={SpeedRoundedIcon}
                    value={draft.difficulty}
                    onChange={set("difficulty")}
                    options={options.difficulties}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <GlassSelect
                    label="Default mode"
                    icon={SchoolRoundedIcon}
                    value={draft.practiceMode}
                    onChange={set("practiceMode")}
                    options={options.modes}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <GlassSelect
                    label="Default time limit"
                    icon={TimerRoundedIcon}
                    value={draft.timeLimit}
                    onChange={set("timeLimit")}
                    options={options.timeLimits.map((value) => ({ value, label: formatMinutes(value) }))}
                  />
                </Grid>
              </Grid>
            </Section>

            <Section title="Practice preferences" description="How long your sessions are by default.">
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <GlassSelect
                    label="Aptitude questions"
                    icon={FormatListNumberedRoundedIcon}
                    value={draft.aptitudeQuestions}
                    onChange={set("aptitudeQuestions")}
                    options={options.aptitude.counts}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <GlassSelect
                    label="Coding problems"
                    icon={FormatListNumberedRoundedIcon}
                    value={draft.codingQuestions}
                    onChange={set("codingQuestions")}
                    options={options.coding.counts}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <GlassSelect
                    label="Interview duration"
                    icon={RecordVoiceOverRoundedIcon}
                    value={draft.interviewDuration}
                    onChange={set("interviewDuration")}
                    options={options.interview.durations.map((value) => ({ value, label: formatMinutes(value) }))}
                  />
                </Grid>
              </Grid>

              <Stack sx={{ mt: 2 }}>
                <FormControlLabel
                  control={<Switch checked={draft.showHints} onChange={(event) => set("showHints")(event.target.checked)} />}
                  label={<Typography sx={{ fontSize: "1.05rem" }}>Show hints and sample answers in practice mode</Typography>}
                />
                <FormControlLabel
                  control={<Switch checked={draft.reduceMotion} onChange={(event) => set("reduceMotion")(event.target.checked)} />}
                  label={<Typography sx={{ fontSize: "1.05rem" }}>Reduce motion (stops animations)</Typography>}
                />
              </Stack>
            </Section>
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          <Stack spacing={2.5}>
            <Section title="Preferred modules" description="These come first on your dashboard. Choose at least one.">
              <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1.25 }}>
                {options.modules.map((module) => {
                  const Icon = MODULE_ICONS[module.value];
                  const on = draft.modules.includes(module.value);
                  return (
                    <Chip
                      key={module.value}
                      icon={Icon ? <Icon /> : undefined}
                      label={module.label}
                      onClick={() => toggleModule(module.value)}
                      aria-pressed={on}
                      className={on ? "liquid-glass-border" : undefined}
                      sx={{
                        px: 0.75,
                        py: 2.25,
                        fontSize: "1.02rem",
                        fontWeight: 700,
                        borderRadius: "999px",
                        bgcolor: on ? "rgba(120,98,199,0.14)" : "rgba(120,98,199,0.03)",
                        color: on ? colors.text : colors.textSecondary,
                        border: `1px solid ${on ? colors.borderAccent : colors.border}`,
                        "& .MuiChip-icon": { color: on ? colors.chrome : colors.textMuted },
                      }}
                    />
                  );
                })}
              </Stack>
            </Section>

            <Section title="Account and sign-in">
              <Typography sx={{ fontSize: "1.05rem" }}>
                {user?.email}{" "}
                <Box component="span" sx={{ color: user?.emailVerified ? colors.success : colors.warning, fontWeight: 700 }}>
                  ({user?.emailVerified ? "verified" : "not verified"})
                </Box>
              </Typography>
              <Button
                component={RouterLink}
                to="/forgot-password"
                state={{ email: user?.email }}
                className="liquid-glass-button-secondary"
                sx={{ mt: 1.5, px: 2 }}
              >
                Change password
              </Button>
              <Typography sx={{ mt: 1, fontSize: "0.98rem", color: colors.textSecondary }}>
                We'll email you a code to confirm it's you.
              </Typography>
            </Section>

            <Section title="Server features" description="What this PrepAI server has set up. Missing features are configured by the admin in the backend .env file.">
              {services ? (
                <>
                  <ServiceRow label="AI question generation" enabled={services.ai} detail={services.ai ? null : "Coding problems come from the offline question bank."} />
                  <ServiceRow
                    label="Code execution"
                    enabled={services.codeExecution}
                    detail={services.codeExecution ? services.codeExecutionProvider : "Run and Submit are unavailable until a Judge0 server is added."}
                  />
                  <ServiceRow
                    label="Email"
                    enabled={services.emailVerification}
                    detail={services.emailVerification ? null : "New accounts and password resets need it to send codes."}
                  />
                </>
              ) : (
                <Typography sx={{ color: colors.textSecondary }}>Couldn't load the server status.</Typography>
              )}
            </Section>
          </Stack>
        </Grid>
      </Grid>

      <Snackbar open={Boolean(toast)} autoHideDuration={5000} onClose={() => setToast(null)}>
        <Alert severity={toast?.severity || "info"} onClose={() => setToast(null)}>
          {toast?.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}
