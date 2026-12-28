import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link as RouterLink, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Collapse,
  Grid,
  IconButton,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { ThemeProvider } from "@mui/material/styles";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import RestartAltRoundedIcon from "@mui/icons-material/RestartAltRounded";
import ClearAllRoundedIcon from "@mui/icons-material/ClearAllRounded";
import TranslateRoundedIcon from "@mui/icons-material/TranslateRounded";
import LightbulbRoundedIcon from "@mui/icons-material/LightbulbRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import TerminalRoundedIcon from "@mui/icons-material/TerminalRounded";

import { codingService } from "../coding";
import CodeEditor from "../editor/CodeEditor";
import ResultPanel from "../editor/ResultPanel";
import { EDITOR_LANGUAGES, LANGUAGE_TEMPLATES } from "../editor/templates";
import GlassSelect from "../../../components/ui/GlassSelect";
import CountdownTimer from "../../../components/ui/CountdownTimer";
import { useAuth } from "../../auth/context/authContext";
import { modules } from "../../../components/layout/navConfig";
import { colors } from "../../../theme/tokens";
import { colors as ink } from "../../../theme/editorTokens";
import editorTheme from "../../../theme/editorDarkTheme";

const DIFFICULTY_TONE = { Easy: colors.success, Medium: colors.warning, Hard: colors.danger };
const statusTone = (statusId) => (statusId === 3 ? ink.success : ink.danger);

const storageKey = (id, language) => `prepai.code.${id}.${language}`;
function readSaved(id, language) {
  try {
    return window.localStorage.getItem(storageKey(id, language));
  } catch {
    return null;
  }
}
function writeSaved(id, language, code) {
  try {
    window.localStorage.setItem(storageKey(id, language), code);
  } catch {
    // Storage full or blocked: the code stays in the editor.
  }
}

function SectionTitle({ children }) {
  return (
    <Typography component="h2" sx={{ fontSize: "1.25rem", fontWeight: 700, mt: 2.5, mb: 0.75 }}>
      {children}
    </Typography>
  );
}

function MonoBlock({ children }) {
  return (
    <Box
      component="pre"
      className="prepai-mono"
      sx={{
        m: 0,
        p: 1.5,
        bgcolor: "#FFFFFF",
        border: `1px solid ${colors.borderSoft}`,
        borderRadius: "12px",
        fontSize: "13.5px",
        lineHeight: 1.6,
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
        color: colors.text,
        overflowX: "auto",
      }}
    >
      {children}
    </Box>
  );
}

export default function CodingProblem() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { preferences } = useAuth();

  const [problem, setProblem] = useState(null);
  const [batch, setBatch] = useState([]);
  const [caps, setCaps] = useState(null);
  const [serverTime, setServerTime] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [language, setLanguage] = useState("Python");
  const [code, setCode] = useState("");
  const [notes, setNotes] = useState("");
  const [stdin, setStdin] = useState("");
  const [tab, setTab] = useState("input");
  const [run, setRun] = useState(null);
  const [judge, setJudge] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [solution, setSolution] = useState(null);
  const [solutionError, setSolutionError] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [timeUp, setTimeUp] = useState(false);
  const loadedFor = useRef("");

  // Load the problem, its set and the last attempt.
  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      setLoading(true);
      setError("");
      setRun(null);
      setJudge(null);
      setSolution(null);
      setSolutionError("");
      setShowHint(false);
      setTimeUp(false);
    }, 0);

    codingService
      .getProblem(id)
      .then(async (data) => {
        if (!active) return;
        const loaded = data.problem;
        const attempt = data.previousAttempt;
        const startLanguage = attempt?.language || loaded.language || preferences?.language || "Python";

        setProblem(loaded);
        setBatch(data.batchProblems || []);
        setCaps(data.capabilities || null);
        setServerTime(data.serverTime || null);
        setLanguage(startLanguage);
        setCode(
          (attempt?.language === startLanguage && attempt?.submittedCode) ||
            readSaved(id, startLanguage) ||
            LANGUAGE_TEMPLATES[startLanguage] ||
            ""
        );
        setNotes(attempt?.notes || "");
        setStdin(loaded.sampleTests?.[0]?.input ?? loaded.examples?.[0]?.input ?? "");
        setHasSubmitted(Boolean(attempt));
        loadedFor.current = id;

        if (searchParams.get("solution") === "1") {
          try {
            const reveal = await codingService.revealSolution(id);
            if (active) setSolution(reveal.problem);
          } catch (err) {
            if (active) setSolutionError(err.message);
          }
        }
      })
      .catch((err) => active && setError(err.message || "Unable to load this coding problem."))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
      clearTimeout(timer);
    };
    // Load once per problem; preferences only seed the first language.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Keep a draft of the code for this problem and language.
  useEffect(() => {
    if (loadedFor.current !== id || !code) return undefined;
    const timer = setTimeout(() => writeSaved(id, language, code), 400);
    return () => clearTimeout(timer);
  }, [id, language, code]);

  const index = batch.findIndex((item) => item._id === id);
  const previous = index > 0 ? batch[index - 1] : null;
  const next = index >= 0 && index < batch.length - 1 ? batch[index + 1] : null;

  const isTest = problem?.mode === "test";
  const locked = isTest && timeUp;
  const executionOff = caps && !caps.execution;
  const solutionUnlocked = !isTest || hasSubmitted || timeUp;

  const sampleTests = useMemo(
    () => problem?.sampleTests?.length ? problem.sampleTests : (problem?.examples || []).map((example) => ({ input: example.input, output: example.output })),
    [problem]
  );

  function changeLanguage(nextLanguage) {
    if (nextLanguage === language) return;
    writeSaved(id, language, code);
    setLanguage(nextLanguage);
    setCode(readSaved(id, nextLanguage) || LANGUAGE_TEMPLATES[nextLanguage] || "");
  }

  async function handleRun() {
    setTab("output");
    setRun({ status: "running" });
    try {
      const data = await codingService.runCode({ language, code, stdin, problemId: id });
      setRun({ status: "done", result: data.result });
      const failed = data.result.statusId !== 3;
      if (failed && (data.result.compileOutput || data.result.stderr)) setTab("errors");
    } catch (err) {
      setRun({ status: "error", message: err.message || "Couldn't run your code." });
    }
  }

  const handleSubmit = useCallback(async () => {
    if (!code.trim()) {
      setTab("tests");
      setJudge({ judged: false, message: "Write some code before submitting." });
      return;
    }
    setSubmitting(true);
    setTab("tests");
    try {
      const data = await codingService.submitCode(id, { submittedCode: code, language, notes });
      setJudge(data.judge);
      setHasSubmitted(true);
      if (data.problem?.solution) setSolution(data.problem);
    } catch (err) {
      setJudge({ judged: false, message: err.message || "Couldn't submit your code." });
    } finally {
      setSubmitting(false);
    }
  }, [code, id, language, notes]);

  async function handleShowSolution() {
    setSolutionError("");
    try {
      const data = await codingService.revealSolution(id);
      setSolution(data.problem);
    } catch (err) {
      setSolutionError(err.message || "The solution isn't available yet.");
    }
  }

  if (loading) {
    return (
      <Box sx={{ display: "grid", placeItems: "center", minHeight: 360 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !problem) {
    return (
      <Box sx={{ maxWidth: 900, mx: "auto", px: 2 }}>
        <Alert severity="error" sx={{ borderRadius: "16px" }}>
          {error || "Coding problem not found."}
        </Alert>
        <Button component={RouterLink} to="/coding" startIcon={<ArrowBackRoundedIcon />} sx={{ mt: 2 }}>
          Back to Coding Practice
        </Button>
      </Box>
    );
  }

  const CodingIcon = modules.coding.icon;
  const statusChip = (() => {
    if (submitting) return { label: "Judging...", color: ink.textSecondary };
    if (run?.status === "running") return { label: "Running...", color: ink.textSecondary };
    if (judge?.judged) return { label: judge.verdict, color: judge.verdict === "Accepted" ? ink.success : ink.danger };
    if (run?.status === "done") return { label: run.result.status, color: statusTone(run.result.statusId) };
    if (run?.status === "error") return { label: "Not run", color: ink.warning };
    return { label: "Ready", color: ink.textSecondary };
  })();

  return (
    <Box sx={{ maxWidth: 1600, mx: "auto", px: { xs: 1.5, sm: 2.5 } }}>
      {/* Problem bar */}
      <Box className="liquid-glass liquid-glass-panel" sx={{ borderRadius: "22px", px: { xs: 2, sm: 2.5 }, py: 1.75, mb: 2 }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} sx={{ alignItems: { md: "center" } }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", flex: 1, minWidth: 0 }}>
            <Tooltip title="Back to the problem set">
              <IconButton
                component={RouterLink}
                to={problem.batchId ? `/coding?batchId=${encodeURIComponent(problem.batchId)}` : "/coding"}
                aria-label="Back to the problem set"
                sx={{ color: colors.text }}
              >
                <ArrowBackRoundedIcon />
              </IconButton>
            </Tooltip>
            <Box className="liquid-chrome" sx={{ width: 44, height: 44, borderRadius: "14px", display: { xs: "none", sm: "grid" }, placeItems: "center", color: "#FFFFFF", flexShrink: 0 }}>
              <CodingIcon />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ color: colors.textSecondary, fontSize: "0.92rem", fontWeight: 700 }}>
                {problem.topic} - Problem {problem.questionNumber}
                {batch.length ? ` of ${batch.length}` : ""}
              </Typography>
              <Typography component="h1" sx={{ fontSize: { xs: "1.55rem", sm: "1.9rem" }, fontWeight: 600, lineHeight: 1.1 }} noWrap>
                {problem.title}
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap", rowGap: 1 }}>
            <Chip size="small" label={problem.difficulty} sx={{ fontWeight: 700, color: DIFFICULTY_TONE[problem.difficulty], bgcolor: "rgba(120,98,199,0.06)" }} />
            <Chip size="small" label={isTest ? "Assessment" : "Practice"} sx={{ fontWeight: 700, bgcolor: "rgba(120,98,199,0.06)", color: colors.text }} />
            {problem.deadline && (
              <CountdownTimer deadline={problem.deadline} serverTime={serverTime} onExpire={() => setTimeUp(true)} />
            )}
            <Tooltip title={previous ? `Previous: ${previous.title}` : "No previous problem"}>
              <span>
                <IconButton aria-label="Previous problem" disabled={!previous} onClick={() => navigate(`/coding/problem/${previous._id}`)} sx={{ color: colors.text }}>
                  <ChevronLeftRoundedIcon />
                </IconButton>
              </span>
            </Tooltip>
            <Tooltip title={next ? `Next: ${next.title}` : "No next problem"}>
              <span>
                <IconButton aria-label="Next problem" disabled={!next} onClick={() => navigate(`/coding/problem/${next._id}`)} sx={{ color: colors.text }}>
                  <ChevronRightRoundedIcon />
                </IconButton>
              </span>
            </Tooltip>
          </Stack>
        </Stack>
      </Box>

      {locked && (
        <Alert severity="warning" sx={{ mb: 2, borderRadius: "16px" }}>
          Time's up for this assessment. The editor is locked and the solution is now available.
        </Alert>
      )}

      <Grid container spacing={2}>
        {/* Problem statement */}
        <Grid size={{ xs: 12, lg: 5 }}>
          <Box
            className="liquid-glass liquid-glass-card"
            sx={{ borderRadius: "22px", p: { xs: 2.25, sm: 3 }, maxHeight: { lg: "calc(100vh - 210px)" }, overflowY: { lg: "auto" } }}
          >
            <Typography sx={{ fontSize: "1.12rem", lineHeight: 1.7, whiteSpace: "pre-line" }}>{problem.problemStatement}</Typography>

            {problem.inputFormat && (
              <>
                <SectionTitle>Input format</SectionTitle>
                <Typography sx={{ color: colors.textSecondary, fontSize: "1.05rem", whiteSpace: "pre-line" }}>{problem.inputFormat}</Typography>
              </>
            )}
            {problem.outputFormat && (
              <>
                <SectionTitle>Output format</SectionTitle>
                <Typography sx={{ color: colors.textSecondary, fontSize: "1.05rem", whiteSpace: "pre-line" }}>{problem.outputFormat}</Typography>
              </>
            )}
            {problem.constraints?.length > 0 && (
              <>
                <SectionTitle>Constraints</SectionTitle>
                <Box component="ul" sx={{ m: 0, pl: 2.5, color: colors.textSecondary }}>
                  {problem.constraints.map((constraint) => (
                    <Box component="li" key={constraint} className="prepai-mono" sx={{ fontSize: "13.5px", lineHeight: 1.9 }}>
                      {constraint}
                    </Box>
                  ))}
                </Box>
              </>
            )}

            {(problem.examples || []).map((example, exampleIndex) => (
              <Box key={exampleIndex}>
                <SectionTitle>Sample {exampleIndex + 1}</SectionTitle>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontSize: "0.92rem", color: colors.textSecondary, mb: 0.5 }}>Input</Typography>
                    <MonoBlock>{example.input}</MonoBlock>
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontSize: "0.92rem", color: colors.textSecondary, mb: 0.5 }}>Output</Typography>
                    <MonoBlock>{example.output}</MonoBlock>
                  </Box>
                </Stack>
                {example.explanation && (
                  <Typography sx={{ mt: 1, color: colors.textSecondary, fontSize: "1.02rem" }}>
                    <b>Explanation:</b> {example.explanation}
                  </Typography>
                )}
              </Box>
            ))}

            <Typography sx={{ mt: 2.5, color: colors.textSecondary, fontSize: "0.98rem" }}>
              {problem.totalTestCount
                ? `Submissions are checked against ${problem.totalTestCount} test cases (${problem.hiddenTestCount} hidden).`
                : "This older problem has no test cases, so submissions are saved without judging."}
            </Typography>

            {!isTest && problem.explanation && preferences?.showHints !== false && (
              <Box sx={{ mt: 2 }}>
                <Button
                  onClick={() => setShowHint((value) => !value)}
                  startIcon={<LightbulbRoundedIcon />}
                  className="liquid-glass-button-secondary"
                  sx={{ px: 2 }}
                  aria-expanded={showHint}
                >
                  {showHint ? "Hide hint" : "Show approach hint"}
                </Button>
                <Collapse in={showHint}>
                  <Typography sx={{ mt: 1.5, color: colors.textSecondary, fontSize: "1.05rem", whiteSpace: "pre-line" }}>
                    {problem.explanation}
                  </Typography>
                </Collapse>
              </Box>
            )}
          </Box>
        </Grid>

        {/* Editor */}
        <Grid size={{ xs: 12, lg: 7 }}>
          <ThemeProvider theme={editorTheme}>
          <Box className="liquid-glass liquid-glass-card editor-dark" sx={{ borderRadius: "22px", overflow: "hidden" }}>
            {/* Toolbar */}
            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: "center", px: { xs: 1.25, sm: 1.75 }, pt: 2.25, pb: 1.5, borderBottom: `1px solid ${ink.borderSoft}`, flexWrap: "wrap", rowGap: 1.75 }}
            >
              <Box sx={{ width: { xs: "100%", sm: 168 }, flexShrink: 0 }}>
                <GlassSelect size="small" dark label="Language" icon={TranslateRoundedIcon} value={language} onChange={changeLanguage} options={EDITOR_LANGUAGES} disabled={locked} />
              </Box>
              <Chip
                icon={<TerminalRoundedIcon />}
                label={statusChip.label}
                aria-live="polite"
                sx={{ maxWidth: 150, minWidth: 0, fontWeight: 700, color: statusChip.color, bgcolor: "rgba(255,255,255,0.05)", "& .MuiChip-icon": { color: statusChip.color } }}
              />
              <Box sx={{ flex: 1, minWidth: 0 }} />
              <Tooltip title="Reset to the starter code for this language">
                <span>
                  <IconButton aria-label="Reset code" onClick={() => setCode(LANGUAGE_TEMPLATES[language] || "")} disabled={locked} sx={{ color: ink.text, p: 0.75 }}>
                    <RestartAltRoundedIcon />
                  </IconButton>
                </span>
              </Tooltip>
              <Tooltip title="Clear the editor (Ctrl+Z undoes it)">
                <span>
                  <IconButton aria-label="Clear editor" onClick={() => setCode("")} disabled={locked} sx={{ color: ink.text, p: 0.75 }}>
                    <ClearAllRoundedIcon />
                  </IconButton>
                </span>
              </Tooltip>
              <Tooltip title={executionOff ? "Code execution isn't set up on this server" : "Run with the input below"}>
                <span>
                  <Button
                    onClick={handleRun}
                    disabled={executionOff || locked || run?.status === "running" || submitting}
                    className="liquid-glass-button-secondary"
                    startIcon={run?.status === "running" ? <CircularProgress size={16} color="inherit" /> : <PlayArrowRoundedIcon />}
                    sx={{ px: 1.75, minWidth: 0 }}
                  >
                    Run
                  </Button>
                </span>
              </Tooltip>
              <Button
                onClick={handleSubmit}
                disabled={locked || submitting}
                className="liquid-glass-button"
                startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : <SendRoundedIcon />}
                sx={{ px: 2, minWidth: 0 }}
              >
                Submit
              </Button>
            </Stack>

            <Box sx={{ height: { xs: 380, lg: "calc(100vh - 470px)" }, minHeight: 340 }}>
              <CodeEditor value={code} onChange={setCode} language={language} readOnly={locked} minHeight={340} ariaLabel={`${language} code editor`} />
            </Box>

            <Box sx={{ borderTop: `1px solid ${ink.borderSoft}`, bgcolor: "rgba(0,0,0,0.35)" }}>
              <ResultPanel
                tab={tab}
                onTab={setTab}
                stdin={stdin}
                onStdin={setStdin}
                run={run}
                judge={judge}
                sampleTests={sampleTests}
                onUseSample={(value) => setStdin(value)}
              />
            </Box>
          </Box>
          </ThemeProvider>

          {executionOff && (
            <Alert severity="info" sx={{ mt: 2, borderRadius: "16px" }}>
              Code execution isn't set up on this server, so Run is unavailable and Submit saves your code without judging it.
            </Alert>
          )}

          {/* Notes and solution */}
          <Box className="liquid-glass liquid-glass-card" sx={{ borderRadius: "22px", p: { xs: 2, sm: 2.5 }, mt: 2 }}>
            <TextField
              fullWidth
              multiline
              minRows={2}
              maxRows={6}
              label="Your notes (saved with your submission)"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              slotProps={{ htmlInput: { maxLength: 2000 } }}
            />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mt: 2, alignItems: { sm: "center" } }}>
              <Button
                onClick={handleShowSolution}
                disabled={!solutionUnlocked || Boolean(solution)}
                startIcon={<VisibilityRoundedIcon />}
                className="liquid-glass-button-secondary"
                sx={{ px: 2.25 }}
              >
                {solution ? "Solution shown below" : "Show solution"}
              </Button>
              {!solutionUnlocked && (
                <Typography sx={{ color: colors.textSecondary, fontSize: "0.98rem" }}>
                  Assessment mode: the solution unlocks after you submit or when time runs out.
                </Typography>
              )}
            </Stack>
            {solutionError && (
              <Alert severity="warning" sx={{ mt: 1.5, borderRadius: "14px" }}>
                {solutionError}
              </Alert>
            )}
            {solution?.solution && (
              <Box sx={{ mt: 2 }}>
                {solution.explanation && (
                  <>
                    <Typography component="h2" sx={{ fontSize: "1.3rem", fontWeight: 700, mb: 0.5 }}>Approach</Typography>
                    <Typography sx={{ color: colors.textSecondary, fontSize: "1.05rem", whiteSpace: "pre-line", mb: 1.5 }}>
                      {solution.explanation}
                    </Typography>
                  </>
                )}
                <Typography component="h2" sx={{ fontSize: "1.3rem", fontWeight: 700, mb: 1 }}>
                  Reference solution ({solution.solutionLanguage || solution.language})
                </Typography>
                <Box sx={{ borderRadius: "14px", overflow: "hidden", border: `1px solid ${colors.borderSoft}` }}>
                  <CodeEditor value={solution.solution} language={solution.solutionLanguage || solution.language} readOnly minHeight={160} maxHeight={480} ariaLabel="Reference solution" />
                </Box>
              </Box>
            )}
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}
