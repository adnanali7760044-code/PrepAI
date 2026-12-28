
import ModuleHeader from "../../../components/ui/ModuleHeader";
import GlassSelect from "../../../components/ui/GlassSelect";
import CountdownTimer from "../../../components/ui/CountdownTimer";
import { modules } from "../../../components/layout/navConfig";
import usePracticeOptions, { formatMinutes } from "../../../hooks/usePracticeOptions";
import { useAuth } from "../../auth/context/authContext";
import { colors } from "../../../theme/tokens";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import LightbulbRoundedIcon from "@mui/icons-material/LightbulbRounded";
import WorkRoundedIcon from "@mui/icons-material/WorkRounded";
import BusinessRoundedIcon from "@mui/icons-material/BusinessRounded";
import TimerRoundedIcon from "@mui/icons-material/TimerRounded";
import SchoolRoundedIcon from "@mui/icons-material/SchoolRounded";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import QuestionText from "../../../components/questions/QuestionText";
import { QuestionNumbers, StepButtons } from "../../../components/questions/QuestionNavigator";
import { HrGuidance, Notices, WrittenFeedback } from "../../../components/questions/AnswerDetails";
import { countWords, useQuestionStep } from "../../../components/questions/format";

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Grid,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import PsychologyRoundedIcon from "@mui/icons-material/PsychologyRounded";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import WorkOutlineRoundedIcon from "@mui/icons-material/WorkOutlineRounded";
import EmojiEventsRoundedIcon from "@mui/icons-material/EmojiEventsRounded";
import QuestionAnswerRoundedIcon from "@mui/icons-material/QuestionAnswerRounded";
import ReplayRoundedIcon from "@mui/icons-material/ReplayRounded";

import {
  createHRInterview,
  getHRHint,
  loadHRInterview,
  loadHRInterviewHistory,
  retryHRFeedback,
  submitHRInterview,
} from "../hrInterview";

const experienceLevels = [
  { value: "Fresher", label: "Fresher" },
  { value: "Internship", label: "Internship applicant" },
  { value: "Experienced", label: "Experienced professional" },
];

const questionCounts = [3, 5, 7, 10];

export default function HRInterview() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { preferences } = useAuth();
  const options = usePracticeOptions();
  const [experienceLevel, setExperienceLevel] = useState("Fresher");
  const [totalQuestions, setTotalQuestions] = useState(5);
  const [category, setCategory] = useState("General HR");
  const [role, setRole] = useState("Any role");
  const [company, setCompany] = useState("Any company");
  const [duration, setDuration] = useState(preferences?.interviewDuration ?? 20);
  const [mode, setMode] = useState(preferences?.practiceMode === "practice" ? "practice" : "mock");
  const [hints, setHints] = useState({});
  const [retrying, setRetrying] = useState(false);
  const [timeUpFor, setTimeUpFor] = useState(null);
  const [interviews, setInterviews] = useState([]);
  const [interview, setInterview] = useState(null);
  const [loadedInterviewId, setLoadedInterviewId] = useState(null);
  const [answers, setAnswers] = useState({});
  const [generating, setGenerating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    loadHRInterviewHistory()
      .then((history) => {
        if (active) setInterviews(history);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.message || "Unable to load HR interview history."
          );
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    let active = true;

    // Clear the previous interview first (deferred one tick so the effect
    // doesn't set state synchronously).
    const reset = setTimeout(() => {
      if (!active) return;
      setInterview(null);
      setLoadedInterviewId(null);
      setHints({});
      if (!id) setAnswers({});
    }, 0);

    if (!id) {
      return () => {
        active = false;
        clearTimeout(reset);
      };
    }

    loadHRInterview(id)
      .then((savedInterview) => {
        if (!active) return;

        setError("");
        setInterview(savedInterview);

        setAnswers(
          Object.fromEntries(
            savedInterview.questions.map((question, index) => [
              index,
              question.userAnswer ?? "",
            ])
          )
        );
      })
      .catch((requestError) => {
        if (active) {
          setInterview(null);
          setError(requestError.message || "Unable to load the HR interview.");
        }
      })
      .finally(() => {
        if (active) setLoadedInterviewId(id);
      });

    return () => {
      active = false;
      clearTimeout(reset);
    };
  }, [id]);

  async function handleStart(event) {
    event.preventDefault();

    setGenerating(true);
    setError("");

    try {
      const result = await createHRInterview({
        experienceLevel,
        totalQuestions,
        category,
        role,
        company,
        duration: mode === "practice" ? 0 : duration,
        mode,
      });

      navigate(`/interview/hr/${result.interviewId}`);
    } catch (requestError) {
      setError(
        requestError.message || "Unable to generate the HR interview."
      );
    } finally {
      setGenerating(false);
    }
  }

  const { stepIndex, goTo, cardRef } = useQuestionStep(interview?.questions.length || 0, interview?._id);
  const questionStates = (interview?.questions || []).map((_, index) => (answers[index]?.trim() ? "answered" : "open"));

  async function handleRetryFeedback() {
    setRetrying(true);
    setError("");
    try {
      setInterview(await retryHRFeedback(id));
    } catch (requestError) {
      setError(requestError.message || "AI feedback isn't available right now.");
    } finally {
      setRetrying(false);
    }
  }

  async function handleSubmit({ timeUp = false } = {}) {
    if (!interview || !id) return;

    // When time runs out, submit what's there; unanswered questions score 0.
    const missing = interview.questions.findIndex((_, index) => !answers[index]?.trim());
    if (!timeUp && missing !== -1) {
      setError(`Please answer every question before submitting. Question ${missing + 1} is still empty.`);
      goTo(missing);
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const result = await submitHRInterview(
        id,
        interview.questions.map((_, index) => answers[index] ?? "")
      );

      setInterview(result);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (requestError) {
      setError(
        requestError.message || "Unable to evaluate your answers."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const activeInterview = id ? interview : null;
  const completed = activeInterview?.status === "completed";
  const timeUp = Boolean(activeInterview?._id) && timeUpFor === activeInterview._id;

  async function showHint(index) {
    setHints((current) => ({ ...current, [index]: { loading: true } }));
    try {
      const data = await getHRHint(id, index);
      setHints((current) => ({ ...current, [index]: data }));
    } catch (requestError) {
      setHints((current) => ({ ...current, [index]: { error: requestError.message || "Sample answer unavailable." } }));
    }
  }

  const answeredCount = Object.values(answers).filter((answer) =>
    answer?.trim()
  ).length;

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "transparent",
        pb: 6,
      }}
    >
      <Container maxWidth="lg" sx={{ pt: { xs: 3, md: 5 } }}>
        {/* MODULE HEADER */}
        <ModuleHeader
          module={modules.hr}
          eyebrow="Interviews"
          title="HR Interview"
          facts={["Behavioural, situational and career questions", "Role and company targeting", "Feedback, structure and sample answers"]}
        />

        {/* QUICK INFO CARDS */}
        <Grid container spacing={2} sx={{ mb: 4 }}>
          {[
            {
              icon: <PsychologyRoundedIcon />,
              title: "Useful Feedback",
              description: "Points, structure and STAR examples",
              color: colors.textSecondary,
              bg: "rgba(120,98,199,0.14)",
            },
            {
              icon: <WorkOutlineRoundedIcon />,
              title: "Real HR Questions",
              description: "Practise placement interviews",
              color: "#715C22",
              bg: "rgba(192,144,64,0.14)",
            },
            {
              icon: <EmojiEventsRoundedIcon />,
              title: "Build Confidence",
              description: "Improve interview readiness",
              color: "#306451",
              bg: "rgba(54,147,116,0.14)",
            },
          ].map((item) => (
            <Grid key={item.title} size={{ xs: 12, sm: 4 }}>
              <Paper className="liquid-glass liquid-glass-panel"
                elevation={0}
                sx={{
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                  p: 2.2,
                  border: "1px solid rgba(120,98,199,0.16)",
                  borderRadius: 3,
                  bgcolor: "transparent",
                }}
              >
                <Box
                  sx={{
                    width: 46,
                    height: 46,
                    flexShrink: 0,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: 2.5,
                    bgcolor: item.bg,
                    color: item.color,
                  }}
                >
                  {item.icon}
                </Box>

                <Box>
                  <Typography sx={{
                    fontWeight: 600
                  }}>{item.title}</Typography>
                  <Typography variant="caption" sx={{
                    color: "text.secondary"
                  }}>
                    {item.description}
                  </Typography>
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>

        {/* ERROR MESSAGE */}
        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {/* LOADING INTERVIEW */}
        {id && loadedInterviewId !== id ? (
          <Paper className="liquid-glass liquid-glass-panel"
            elevation={0}
            sx={{
              p: 5,
              mb: 4,
              border: "1px solid rgba(120,98,199,0.16)",
              borderRadius: 4,
              textAlign: "center",
            }}
          >
            <CircularProgress />
            <Typography
              sx={{
                color: "text.secondary",
                mt: 2
              }}>
              Loading your HR interview...
            </Typography>
          </Paper>
        ) : activeInterview ? (
          /* ACTIVE INTERVIEW / RESULTS */
          <Box component="section" sx={{ mb: 4 }}>
            {/* INTERVIEW HEADER */}
            <Paper className="liquid-glass liquid-glass-panel"
              elevation={0}
              sx={{
                p: { xs: 2.5, md: 3 },
                mb: 3,
                border: "1px solid rgba(120,98,199,0.16)",
                borderRadius: 4,
                bgcolor: "transparent",
              }}
            >
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                sx={{
                  justifyContent: "space-between",
                  alignItems: { xs: "flex-start", sm: "center" }
                }}>
                <Box>
                  <Typography variant="h5" sx={{
                    fontWeight: 500
                  }}>
                    {completed ? "Interview Results" : "Your HR Questions"}
                  </Typography>

                  <Typography
                    variant="body2"
                    sx={{
                      color: "text.secondary",
                      mt: 0.7
                    }}>
                    {activeInterview.experienceLevel} ·{" "}
                    {activeInterview.totalQuestions} questions
                    {activeInterview.category ? ` · ${activeInterview.category}` : ""}
                    {activeInterview.role && activeInterview.role !== "Any role" ? ` · ${activeInterview.role}` : ""}
                    {activeInterview.company && activeInterview.company !== "Any company" ? ` · ${activeInterview.company}` : ""}
                    {activeInterview.mode ? ` · ${activeInterview.mode === "practice" ? "Practice" : "Mock interview"}` : ""}
                  </Typography>
                </Box>

                <Chip
                  icon={
                    completed ? (
                      <CheckCircleRoundedIcon />
                    ) : (
                      <QuestionAnswerRoundedIcon />
                    )
                  }
                  label={completed ? "Completed" : "In Progress"}
                  color={completed ? "success" : "primary"}
                  variant="outlined"
                />
                {!completed && activeInterview.deadline && (
                  <CountdownTimer
                    deadline={activeInterview.deadline}
                    serverTime={activeInterview.serverTime}
                    onExpire={() => {
                      setTimeUpFor(activeInterview._id);
                      handleSubmit({ timeUp: true });
                    }}
                  />
                )}
              </Stack>

              {!completed && (
                <Box sx={{ mt: 3 }}>
                  <Stack
                    direction="row"
                    sx={{
                      justifyContent: "space-between",
                      mb: 1
                    }}>
                    <Typography variant="body2" sx={{
                      fontWeight: 600
                    }}>
                      Your progress
                    </Typography>

                    <Typography variant="body2" sx={{
                      color: "text.secondary"
                    }}>
                      {answeredCount} / {activeInterview.questions.length} answered
                    </Typography>
                  </Stack>

                  <Box
                    sx={{
                      height: 8,
                      borderRadius: 10,
                      bgcolor: "var(--lg-fill)",
                      overflow: "hidden",
                    }}
                  >
                    <Box
                      sx={{
                        height: "100%",
                        width: `${
                          activeInterview.questions.length
                            ? (answeredCount /
                                activeInterview.questions.length) *
                              100
                            : 0
                        }%`,
                        borderRadius: 10,
                        bgcolor: "#A18BD9",
                        transition: "width 0.3s ease",
                      }}
                    />
                  </Box>
                </Box>
              )}

              {completed && (
                <Box
                  sx={{
                    mt: 3,
                    p: 2.5,
                    borderRadius: 3,
                    bgcolor: "rgba(120,98,199,0.14)",
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      color: "text.secondary",
                      fontWeight: 600
                    }}>
                    OVERALL SCORE
                  </Typography>

                  <Typography
                    variant="h4"
                    sx={{ color: colors.textSecondary,
                      fontWeight: 500,
                      mt: 0.5
                    }}>
                    {activeInterview.totalScore} /{" "}
                    {activeInterview.totalQuestions * 10}
                  </Typography>

                  <Typography variant="body2" sx={{
                    color: "text.secondary"
                  }}>
                    {Math.round(
                      (activeInterview.totalScore /
                        (activeInterview.totalQuestions * 10)) *
                        100
                    )}
                    % overall performance
                  </Typography>
                </Box>
              )}
            </Paper>

            <Notices items={activeInterview.notices} />
            {completed && activeInterview.questions.some((item) => item.evaluation === "basic") && (
              <Button onClick={handleRetryFeedback} disabled={retrying} className="liquid-glass-button-secondary" startIcon={<AutoAwesomeRoundedIcon />} sx={{ mb: 3, px: 2.25 }}>
                {retrying ? "Asking the AI..." : "Try AI feedback again"}
              </Button>
            )}

            {!completed && (
              <Box sx={{ mb: 2.5 }}>
                <QuestionNumbers states={questionStates} current={stepIndex} onGo={goTo} />
              </Box>
            )}

            {/* QUESTIONS */}
            <Stack spacing={2.5}>
              {activeInterview.questions.map((question, index) => {
                if (!completed && index !== stepIndex) return null;
                const guide = hints[index];
                return (
                  <Paper
                    key={question._id ?? index}
                    ref={completed ? undefined : cardRef}
                    className="liquid-glass liquid-glass-panel"
                    elevation={0}
                    sx={{ p: { xs: 2.5, md: 3.5 }, border: "1px solid rgba(120,98,199,0.16)", borderRadius: 3.5, scrollMarginTop: 90 }}
                  >
                    <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1, mb: 2 }}>
                      <Typography component="h3" sx={{ fontFamily: "inherit", fontSize: "1rem", fontWeight: 700, color: colors.highlightSoft }}>
                        Question {index + 1} of {activeInterview.questions.length}
                      </Typography>
                      <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1 }}>
                        {question.category && question.category !== activeInterview.category && <Chip size="small" variant="outlined" label={question.category} />}
                        {completed && (
                          <Chip size="small" label={`${question.score} / 10`} color={question.score >= 7 ? "success" : question.score >= 5 ? "warning" : "error"} />
                        )}
                      </Stack>
                    </Stack>

                    <QuestionText text={question.question} sx={{ mb: 1 }} />
                    <Typography sx={{ color: colors.textMuted, mb: 2.5 }}>{question.purpose}</Typography>

                    {completed ? (
                      <Stack spacing={2.5}>
                        <WrittenFeedback question={question} />
                        <Divider />
                        <HrGuidance guide={question} />
                      </Stack>
                    ) : (
                      <TextField
                        label="Your answer"
                        placeholder="Describe your answer in your own words..."
                        value={answers[index] ?? ""}
                        onChange={(event) => setAnswers((current) => ({ ...current, [index]: event.target.value }))}
                        multiline
                        minRows={5}
                        slotProps={{ htmlInput: { maxLength: 5000 } }}
                        helperText={`${countWords(answers[index] ?? "")} words. Aim for 50 to 150.`}
                        fullWidth
                        disabled={timeUp || submitting}
                        sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2.5, bgcolor: "var(--lg-fill)" } }}
                      />
                    )}

                    {!completed && activeInterview.mode === "practice" && preferences?.showHints !== false && (
                      <Box sx={{ mt: 1.5 }}>
                        {!guide?.sampleAnswer && (
                          <Button
                            onClick={() => showHint(index)}
                            disabled={guide?.loading}
                            startIcon={<LightbulbRoundedIcon />}
                            className="liquid-glass-button-secondary"
                            sx={{ px: 2 }}
                          >
                            {guide?.loading ? "Loading..." : "Show how to answer"}
                          </Button>
                        )}
                        {guide?.error && <Typography sx={{ mt: 1, color: colors.warning }}>{guide.error}</Typography>}
                        {guide?.sampleAnswer && (
                          <Box sx={{ p: 2, borderRadius: "14px", border: `1px solid ${colors.borderAccent}`, bgcolor: "rgba(120,98,199,0.05)" }}>
                            <HrGuidance guide={guide} />
                            <Typography sx={{ mt: 2, color: colors.textMuted }}>Use this as a guide. Your answer should use your own experiences.</Typography>
                          </Box>
                        )}
                      </Box>
                    )}

                    {!completed && <StepButtons current={stepIndex} count={activeInterview.questions.length} onGo={goTo} />}
                  </Paper>
                );
              })}

              {!completed ? (
                <Paper className="liquid-glass liquid-glass-panel"
                  elevation={0}
                  sx={{
                    p: 2.5,
                    border: "1px solid rgba(120,98,199,0.16)",
                    borderRadius: 3,
                    bgcolor: "transparent",
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      color: "text.secondary",
                      mb: 2
                    }}>
                    Review your answers before you submit them.
                  </Typography>

                  <Button
                    fullWidth
                    variant="contained"
                    size="large"
                    onClick={() => handleSubmit()}
                    disabled={submitting}
                    startIcon={
                      submitting ? (
                        <CircularProgress size={19} color="inherit" />
                      ) : (
                        <AutoAwesomeRoundedIcon />
                      )
                    }
                    sx={{
                      py: 1.5,
                      borderRadius: 2.5,
                      fontWeight: 600,
                      textTransform: "none",
                      background: "linear-gradient(110deg, #A18BD9, #A18BD9)",
                    }}
                  >
                    {submitting
                      ? "Evaluating your answers..."
                      : "Submit and Evaluate Answers"}
                  </Button>
                </Paper>
              ) : (
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<ReplayRoundedIcon />}
                  onClick={() => navigate("/interview/hr")}
                  sx={{
                    py: 1.5,
                    borderRadius: 2.5,
                    fontWeight: 600,
                    textTransform: "none",
                    background: "linear-gradient(110deg, #A18BD9, #A18BD9)",
                  }}
                >
                  Start Another HR Interview
                </Button>
              )}
            </Stack>
          </Box>
        ) : (
          /* GENERATOR FORM */
          <Paper className="liquid-glass liquid-glass-panel"
            id="hr-generator"
            component="form"
            onSubmit={handleStart}
            elevation={0}
            sx={{
              p: { xs: 2.5, sm: 3, md: 4 },
              mb: 4,
              border: "1px solid rgba(120,98,199,0.16)",
              borderRadius: 4,
              bgcolor: "transparent",
              boxShadow: "0 10px 35px rgba(44,30,120,0.069)",
              scrollMarginTop: 24,
            }}
          >
            <Stack direction="row" spacing={1.5} sx={{
              alignItems: "center"
            }}>
              <Box
                sx={{
                  width: 46,
                  height: 46,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: 2.5,
                  color: colors.textSecondary,
                  bgcolor: "rgba(120,98,199,0.14)",
                }}
              >
                <AutoAwesomeRoundedIcon />
              </Box>

              <Box>
                <Typography variant="h5" sx={{
                  fontWeight: 500
                }}>
                  Create your HR practice session
                </Typography>

                <Typography variant="body2" sx={{
                  color: "text.secondary"
                }}>
                  Customize your interview preparation.
                </Typography>
              </Box>
            </Stack>

            <Divider sx={{ my: 3 }} />

            {/* EXPERIENCE LEVEL */}
            <Box sx={{ mb: 3.5 }}>
              <Stack
                direction="row"
                spacing={1.5}
                sx={{
                  alignItems: "center",
                  mb: 2
                }}>
                <Typography
                  sx={{
                    fontWeight: 500,
                    color: colors.textSecondary,
                    bgcolor: "rgba(120,98,199,0.14)",
                    px: 1.5,
                    py: 0.7,
                    borderRadius: 2,
                    fontSize: "0.85rem",
                  }}
                >
                  01
                </Typography>

                <Box>
                  <Typography sx={{
                    fontWeight: 500
                  }}>
                    Select Experience Level
                  </Typography>

                  <Typography variant="caption" sx={{
                    color: "text.secondary"
                  }}>
                    Choose the category that describes your current career stage.
                  </Typography>
                </Box>
              </Stack>

              <Grid container spacing={2}>
                {experienceLevels.map((level) => {
                  const selected = experienceLevel === level.value;

                  return (
                    <Grid key={level.value} size={{ xs: 12, sm: 4 }}>
                      <Paper className={`liquid-glass liquid-glass-panel${selected ? " option-selected" : ""}`}
                        onClick={() => setExperienceLevel(level.value)}
                        elevation={0}
                        sx={{
                          position: "relative",
                          height: "100%",
                          p: 2.2,
                          cursor: "pointer",
                          borderRadius: 3,
                          border: selected
                            ? "2px solid #A18BD9"
                            : "1px solid rgba(120,98,199,0.16)",
                          bgcolor: selected ? "rgba(120,98,199,0.14)" : "var(--lg-fill)",
                          transition: "all 0.2s ease",
                          "&:hover": {
                            borderColor: colors.textSecondary,
                            bgcolor: "var(--lg-fill)",
                          },
                        }}
                      >
                        {selected && (
                          <CheckCircleRoundedIcon
                            sx={{
                              position: "absolute",
                              top: 12,
                              right: 12,
                              color: colors.textSecondary,
                            }}
                          />
                        )}

                        <Typography
                          sx={{
                            fontWeight: 500,
                            color: selected ? colors.textSecondary : colors.text,
                            mb: 0.5
                          }}>
                          {level.label}
                        </Typography>

                        <Typography variant="caption" sx={{
                          color: "text.secondary"
                        }}>
                          {level.value === "Fresher"
                            ? "Preparing for your first job"
                            : level.value === "Internship"
                              ? "Applying for internships"
                              : "Preparing for a professional role"}
                        </Typography>
                      </Paper>
                    </Grid>
                  );
                })}
              </Grid>
            </Box>

            <Divider sx={{ mb: 3.5 }} />

            {/* QUESTION COUNT */}
            <Box sx={{ mb: 3 }}>
              <Stack
                direction="row"
                spacing={1.5}
                sx={{
                  alignItems: "center",
                  mb: 2
                }}>
                <Typography
                  sx={{
                    fontWeight: 500,
                    color: colors.textSecondary,
                    bgcolor: "rgba(120,98,199,0.14)",
                    px: 1.5,
                    py: 0.7,
                    borderRadius: 2,
                    fontSize: "0.85rem",
                  }}
                >
                  02
                </Typography>

                <Box>
                  <Typography sx={{
                    fontWeight: 500
                  }}>
                    Number of Questions
                  </Typography>

                  <Typography variant="caption" sx={{
                    color: "text.secondary"
                  }}>
                    Choose how many HR questions you want to practise.
                  </Typography>
                </Box>
              </Stack>

              <Grid container spacing={2}>
                {questionCounts.map((count) => {
                  const selected = totalQuestions === count;

                  return (
                    <Grid key={count} size={{ xs: 6, sm: 3 }}>
                      <Paper className={`liquid-glass liquid-glass-panel${selected ? " option-selected" : ""}`}
                        onClick={() => setTotalQuestions(count)}
                        elevation={0}
                        sx={{
                          p: 2,
                          cursor: "pointer",
                          textAlign: "center",
                          borderRadius: 3,
                          border: selected
                            ? "2px solid #A18BD9"
                            : "1px solid rgba(120,98,199,0.16)",
                          bgcolor: selected ? "rgba(120,98,199,0.14)" : "var(--lg-fill)",
                          transition: "all 0.2s ease",
                          "&:hover": {
                            borderColor: colors.textSecondary,
                            bgcolor: "var(--lg-fill)",
                          },
                        }}
                      >
                        <Typography
                          variant="h5"
                          sx={{ color: selected ? colors.textSecondary : "text.primary",
                            fontWeight: 500
                          }}
                        >
                          {count}
                        </Typography>

                        <Typography variant="caption" sx={{
                          color: "text.secondary"
                        }}>
                          Questions
                        </Typography>
                      </Paper>
                    </Grid>
                  );
                })}
              </Grid>
            </Box>

            {/* SESSION OPTIONS */}
            <Box sx={{ mb: 1 }}>
              <Typography sx={{ fontWeight: 600, mb: 1.5, fontSize: "1.1rem" }}>Session options</Typography>
              <Grid container spacing={1.5}>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <GlassSelect label="Question focus" icon={CategoryRoundedIcon} value={category} onChange={setCategory} options={options.interview.hrCategories} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <GlassSelect label="Target role" icon={WorkRoundedIcon} value={role} onChange={setRole} options={options.interview.roles} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <GlassSelect label="Company preference" icon={BusinessRoundedIcon} value={company} onChange={setCompany} options={options.interview.companies} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <GlassSelect label="Mode" icon={SchoolRoundedIcon} value={mode} onChange={setMode} options={options.interview.modes} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <GlassSelect
                    label="Interview duration"
                    icon={TimerRoundedIcon}
                    value={duration}
                    onChange={(value) => setDuration(Number(value))}
                    disabled={mode === "practice"}
                    helperText={mode === "practice" ? "Practice mode is untimed." : undefined}
                    options={options.interview.durations.map((value) => ({ value, label: formatMinutes(value) }))}
                  />
                </Grid>
              </Grid>
            </Box>

            {/* GENERATE BUTTON */}
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={generating}
              startIcon={
                generating ? (
                  <CircularProgress size={19} color="inherit" />
                ) : (
                  <AutoAwesomeRoundedIcon />
                )
              }
              sx={{
                mt: 3,
                py: 1.6,
                borderRadius: 2.5,
                fontSize: "1rem",
                fontWeight: 600,
                textTransform: "none",
                background: "linear-gradient(110deg, #A18BD9, #A18BD9)",
                boxShadow: "0 8px 20px rgba(120,98,199,0.2)",
                "&:hover": {
                  background: "linear-gradient(110deg, #A18BD9, #A18BD9)",
                  boxShadow: "0 10px 24px rgba(120,98,199,0.27)",
                },
              }}
            >
              {generating
                ? "Generating your HR interview..."
                : "Generate HR Interview"}
            </Button>
          </Paper>
        )}

        {/* HR INTERVIEW HISTORY */}
        {!id && (
          <Box component="section" id="hr-history" sx={{ scrollMarginTop: 24 }}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.5}
              sx={{
                justifyContent: "space-between",
                alignItems: { xs: "flex-start", sm: "center" },
                mb: 2.5
              }}>
              <Box>
                <Stack direction="row" spacing={1.2} sx={{
                  alignItems: "center"
                }}>
                  <HistoryRoundedIcon color="primary" />

                  <Typography variant="h5" sx={{
                    fontWeight: 500
                  }}>
                    Previous HR Interviews
                  </Typography>
                </Stack>

                <Typography
                  variant="body2"
                  sx={{
                    color: "text.secondary",
                    mt: 0.7
                  }}>
                  Continue an unfinished interview or review your previous results.
                </Typography>
              </Box>

              <Chip
                label={`${interviews.length} sessions`}
                color="primary"
                variant="outlined"
              />
            </Stack>

            {interviews.length === 0 ? (
              <Paper className="liquid-glass liquid-glass-panel"
                elevation={0}
                sx={{
                  p: { xs: 3, md: 4 },
                  textAlign: "center",
                  border: "1px dashed rgba(120,98,199,0.16)",
                  borderRadius: 4,
                  bgcolor: "transparent",
                }}
              >
                <Box
                  sx={{
                    width: 60,
                    height: 60,
                    mx: "auto",
                    mb: 2,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: 3,
                    bgcolor: "rgba(120,98,199,0.14)",
                    color: colors.textSecondary,
                  }}
                >
                  <HistoryRoundedIcon sx={{ fontSize: 30 }} />
                </Box>

                <Typography variant="h6" sx={{
                  fontWeight: 500
                }}>
                  No HR interviews yet
                </Typography>

                <Typography
                  variant="body2"
                  sx={{
                    color: "text.secondary",
                    mt: 1
                  }}>
                  Your generated HR interview sessions will appear here.
                </Typography>
              </Paper>
            ) : (
              <Stack spacing={2}>
                {interviews.map((item) => {
                  const isCompleted = item.status === "completed";

                  return (
                    <Paper className="liquid-glass liquid-glass-panel"
                      key={item._id}
                      elevation={0}
                      sx={{
                        p: { xs: 2, md: 2.5 },
                        border: "1px solid rgba(120,98,199,0.16)",
                        borderRadius: 3,
                        bgcolor: "transparent",
                        transition: "all 0.2s ease",
                        "&:hover": {
                          borderColor: "rgba(120,98,199,0.38)",
                          boxShadow: "0 8px 24px rgba(120,98,199,0.06)",
                        },
                      }}
                    >
                      <Stack
                        direction={{ xs: "column", sm: "row" }}
                        spacing={2}
                        sx={{
                          justifyContent: "space-between",
                          alignItems: { xs: "flex-start", sm: "center" }
                        }}>
                        <Stack
                          direction="row"
                          spacing={2}
                          sx={{
                            alignItems: "center",
                            minWidth: 0
                          }}>
                          <Box
                            sx={{
                              width: 48,
                              height: 48,
                              flexShrink: 0,
                              display: "grid",
                              placeItems: "center",
                              borderRadius: 2.5,
                              bgcolor: isCompleted ? "rgba(54,147,116,0.14)" : "rgba(120,98,199,0.14)",
                              color: isCompleted ? "#306451" : colors.textSecondary,
                            }}
                          >
                            {isCompleted ? (
                              <CheckCircleRoundedIcon />
                            ) : (
                              <QuestionAnswerRoundedIcon />
                            )}
                          </Box>

                          <Box sx={{ minWidth: 0 }}>
                            <Typography sx={{
                              fontWeight: 500
                            }}>
                              {item.experienceLevel} · {item.totalQuestions} questions
                            </Typography>

                            <Typography
                              variant="body2"
                              sx={{
                                color: "text.secondary",
                                mt: 0.5
                              }}>
                              {isCompleted
                                ? `Completed · ${item.totalScore}/${item.totalQuestions * 10}`
                                : "Interview in progress"}
                            </Typography>
                          </Box>
                        </Stack>

                        <Stack
                          direction="row"
                          spacing={1.5}
                          sx={{
                            alignItems: "center",
                            width: { xs: "100%", sm: "auto" }
                          }}>
                          <Chip
                            size="small"
                            label={isCompleted ? "Completed" : "In Progress"}
                            color={isCompleted ? "success" : "warning"}
                            variant="outlined"
                          />

                          <Button
                            variant={isCompleted ? "outlined" : "contained"}
                            endIcon={<ArrowForwardRoundedIcon />}
                            onClick={() =>
                              navigate(`/interview/hr/${item._id}`)
                            }
                            sx={{
                              ml: "auto",
                              borderRadius: 2,
                              textTransform: "none",
                              fontWeight: 600,
                              whiteSpace: "nowrap",
                            }}
                          >
                            {isCompleted ? "Review" : "Continue"}
                          </Button>
                        </Stack>
                      </Stack>
                    </Paper>
                  );
                })}
              </Stack>
            )}
          </Box>
        )}
      </Container>
    </Box>
  );
}
