
import { useEffect, useState } from "react";
import ModuleHeader from "../../../components/ui/ModuleHeader";
import GlassSelect from "../../../components/ui/GlassSelect";
import CountdownTimer from "../../../components/ui/CountdownTimer";
import { modules } from "../../../components/layout/navConfig";
import usePracticeOptions, { formatMinutes } from "../../../hooks/usePracticeOptions";
import { useAuth } from "../../auth/context/authContext";
import { colors } from "../../../theme/tokens";
import MemoryRoundedIcon from "@mui/icons-material/MemoryRounded";
import WorkRoundedIcon from "@mui/icons-material/WorkRounded";
import BusinessRoundedIcon from "@mui/icons-material/BusinessRounded";
import TimerRoundedIcon from "@mui/icons-material/TimerRounded";
import SchoolRoundedIcon from "@mui/icons-material/SchoolRounded";
import FormatListBulletedRoundedIcon from "@mui/icons-material/FormatListBulletedRounded";
import FactCheckRoundedIcon from "@mui/icons-material/FactCheckRounded";
import { useNavigate, useParams } from "react-router-dom";

import OptionList from "../../../components/questions/OptionList";
import QuestionText from "../../../components/questions/QuestionText";
import { QuestionNumbers, StepButtons } from "../../../components/questions/QuestionNavigator";
import { Notices, PointList, Section, TechnicalModelAnswer, Verdict, WrittenFeedback } from "../../../components/questions/AnswerDetails";
import { countWords, useQuestionStep } from "../../../components/questions/format";

import {
  Alert,
  Grid,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import PsychologyRoundedIcon from "@mui/icons-material/PsychologyRounded";
import EmojiEventsRoundedIcon from "@mui/icons-material/EmojiEventsRounded";
import LightbulbRoundedIcon from "@mui/icons-material/LightbulbRounded";
import AssignmentRoundedIcon from "@mui/icons-material/AssignmentRounded";

import {
  loadInterview,
  startInterview,
  submitInterview,
  getTechnicalInterviewResult,
  getTechnicalHint,
  checkTechnicalAnswer,
  retryTechnicalFeedback,
} from "../techInterview";

function isInterviewCompleted(interview) {
  return (
    interview?.status === "completed" ||
    interview?.completed === true
  );
}

const fieldStyles = {
  "& .MuiOutlinedInput-root": {
    borderRadius: 2.5,
    bgcolor: "var(--lg-fill)",
  },
};

export default function TechSetup() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { preferences } = useAuth();
  const options = usePracticeOptions();
  const [subject, setSubject] = useState("Data Structures and Algorithms");
  const [difficulty, setDifficulty] = useState(preferences?.difficulty || "Medium");
  const [numberOfQuestions, setNumberOfQuestions] = useState(5);
  const [format, setFormat] = useState("written");
  const [role, setRole] = useState("Any role");
  const [company, setCompany] = useState("Any company");
  const [duration, setDuration] = useState(preferences?.interviewDuration ?? 20);
  const [mode, setMode] = useState(preferences?.practiceMode === "practice" ? "practice" : "mock");
  const [hints, setHints] = useState({});
  const [checks, setChecks] = useState({});
  const [checking, setChecking] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [timeUpFor, setTimeUpFor] = useState(null);

  const [interview, setInterview] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    if (!id) return undefined;

    async function fetchInterview() {
      setLoading(true);
      setError("");
      setInterview(null);
      setAnswers({});
      setHints({});
      setChecks({});

      try {
        let savedInterview = await loadInterview(id);

        if (isInterviewCompleted(savedInterview)) {
          const response = await getTechnicalInterviewResult(id);
          savedInterview = response?.interview ?? response;
        }

        if (cancelled) return;

        if (!Array.isArray(savedInterview?.questions)) {
          throw new Error("Interview questions were not found.");
        }

        setInterview(savedInterview);

        const savedAnswers = {};

        savedInterview.questions.forEach((question) => {
          if (typeof question.userAnswer === "string") savedAnswers[question._id] = question.userAnswer;
          if (question.checked) savedAnswers[question._id] = question.selectedAnswer;
        });

        setAnswers(savedAnswers);
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load the interview.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchInterview();

    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleStart() {
    setLoading(true);
    setError("");

    try {
      const interviewId = await startInterview({
        subject,
        difficulty,
        numberOfQuestions,
        role,
        company,
        duration: mode === "practice" ? 0 : duration,
        mode,
        format,
      });

      navigate(`/interview/technical/${interviewId}`);
    } catch (err) {
      setError(err.message || "Unable to start the interview.");
    } finally {
      setLoading(false);
    }
  }

  const { stepIndex, goTo, cardRef } = useQuestionStep(interview?.questions.length || 0, interview?._id);
  const setAnswer = (questionId, value) => setAnswers((current) => ({ ...current, [questionId]: value }));
  const isAnswered = (question) => {
    const answer = answers[question._id];
    return question.type === "mcq" ? Number.isInteger(answer) : Boolean(answer?.trim());
  };
  const questionStates = (interview?.questions || []).map((question, index) => {
    const check = checks[index] || (question.checked ? question : null);
    if (check) return check.selectedAnswer === check.correctAnswer ? "correct" : "wrong";
    return isAnswered(question) ? "answered" : "open";
  });

  async function handleSubmit({ timeUp = false } = {}) {
    if (!interview?.questions?.length) return;

    // When time runs out, submit what's there; unanswered questions score 0.
    const missing = interview.questions.findIndex((question) => !isAnswered(question));
    if (missing !== -1 && !timeUp) {
      setError(`Please answer every question before submitting. Question ${missing + 1} is still empty.`);
      goTo(missing);
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const evaluatedInterview = await submitInterview(id, answers);
      setInterview(evaluatedInterview);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err.message || "Unable to submit your answers.");
    } finally {
      setSubmitting(false);
    }
  }

  async function checkAnswer(index, question) {
    setChecking(true);
    setError("");
    try {
      const data = await checkTechnicalAnswer(id, index, answers[question._id]);
      setChecks((current) => ({ ...current, [index]: data }));
      setAnswer(question._id, data.selectedAnswer);
    } catch (err) {
      setError(err.message || "Unable to check this answer.");
    } finally {
      setChecking(false);
    }
  }

  async function handleRetryFeedback() {
    setRetrying(true);
    setError("");
    try {
      setInterview(await retryTechnicalFeedback(id));
    } catch (err) {
      setError(err.message || "AI feedback isn't available right now.");
    } finally {
      setRetrying(false);
    }
  }

  const completed = isInterviewCompleted(interview);
  const timeUp = Boolean(interview?._id) && timeUpFor === interview._id;

  async function showHint(index) {
    setHints((current) => ({ ...current, [index]: { loading: true } }));
    try {
      const data = await getTechnicalHint(id, index);
      setHints((current) => ({ ...current, [index]: { keyPoints: data.keyPoints || [] } }));
    } catch (err) {
      setHints((current) => ({ ...current, [index]: { error: err.message || "Hint unavailable." } }));
    }
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "transparent", pb: 7 }}>
      <Container maxWidth="lg" sx={{ py: { xs: 2.5, md: 4 } }}>

        {/* MODULE HEADER */}
        <ModuleHeader
          module={modules.technical}
          eyebrow="Interviews"
          title="Technical Interview"
          facts={[`${options.interview.technicalSubjects.length} subjects`, "Written and multiple-choice questions", "Model answers and explanations"]}
        />

        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {/* LOADING */}
        {loading && (
          <Paper className="liquid-glass liquid-glass-panel"
            elevation={0}
            sx={{
              py: 8,
              borderRadius: 3,
              border: "1px solid rgba(120,98,199,0.16)",
              textAlign: "center",
            }}
          >
            <CircularProgress />
            <Typography
              sx={{
                color: "text.secondary",
                mt: 2
              }}>
              {id ? "Loading your interview..." : "Generating your interview..."}
            </Typography>
          </Paper>
        )}

        {/* GENERATION FORM */}
        {!id && !loading && (
          <>
            <Paper className="liquid-glass liquid-glass-panel"
              elevation={0}
              sx={{
                p: { xs: 2.5, md: 4 },
                borderRadius: 3.5,
                border: "1px solid rgba(120,98,199,0.16)",
                bgcolor: "transparent",
              }}
            >
              <Stack direction="row" spacing={1.5} sx={{
                alignItems: "center"
              }}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: 2.5,
                    bgcolor: "rgba(120,98,199,0.14)",
                    color: colors.textSecondary,
                  }}
                >
                  <AssignmentRoundedIcon />
                </Box>

                <Box>
                  <Typography variant="h5" sx={{
                    fontWeight: 500
                  }}>
                    Create Your Interview
                  </Typography>
                  <Typography variant="body2" sx={{
                    color: "text.secondary"
                  }}>
                    Configure your practice session.
                  </Typography>
                </Box>
              </Stack>

              <Divider sx={{ my: 3 }} />

              <Stack spacing={3}>
                <Box>
                  <Typography
                    sx={{
                      fontWeight: 600,
                      mb: 1
                    }}>
                    01. Select Subject
                  </Typography>

                  <Typography
                    variant="body2"
                    sx={{
                      color: "text.secondary",
                      mb: 1.5
                    }}>
                    Choose the technical area you want to practise.
                  </Typography>

                  <GlassSelect
                    label="Interview subject"
                    icon={MemoryRoundedIcon}
                    value={subject}
                    onChange={setSubject}
                    options={options.interview.technicalSubjects}
                  />
                </Box>

                <Divider />

                <Box>
                  <Typography
                    sx={{
                      fontWeight: 600,
                      mb: 1
                    }}>
                    02. Choose Difficulty
                  </Typography>

                  <Typography
                    variant="body2"
                    sx={{
                      color: "text.secondary",
                      mb: 1.5
                    }}>
                    Select the level that matches your preparation.
                  </Typography>

                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={1.5}
                  >
                    {["Easy", "Medium", "Hard"].map((item) => {
                      const selected = difficulty === item;

                      return (
                        <Paper className={`liquid-glass liquid-glass-panel${selected ? " option-selected" : ""}`}
                          key={item}
                          variant="outlined"
                          onClick={() => setDifficulty(item)}
                          sx={{
                            flex: 1,
                            p: 2,
                            cursor: "pointer",
                            borderRadius: 2.5,
                            borderWidth: selected ? 2 : 1,
                            borderColor: selected ? "#A18BD9" : "rgba(120,98,199,0.16)",
                            bgcolor: selected ? "rgba(120,98,199,0.14)" : "var(--lg-fill)",
                            transition: "all .2s ease",
                            "&:hover": {
                              borderColor: "#A18BD9",
                            },
                          }}
                        >
                          <Stack
                            direction="row"
                            sx={{
                              alignItems: "center",
                              justifyContent: "space-between"
                            }}>
                            <Typography
                              sx={{ color: selected ? "secondary.main" : "text.primary",
                                fontWeight: 600
                              }}
                            >
                              {item}
                            </Typography>

                            {selected && (
                              <CheckCircleRoundedIcon
                                color="primary"
                                fontSize="small"
                              />
                            )}
                          </Stack>

                          <Typography
                            variant="caption"
                            sx={{
                              color: "text.secondary"
                            }}
                          >
                            {item === "Easy"
                              ? "Fundamental concepts"
                              : item === "Medium"
                                ? "Conceptual understanding"
                                : "Advanced problem solving"}
                          </Typography>
                        </Paper>
                      );
                    })}
                  </Stack>
                </Box>

                <Divider />

                <Box>
                  <Typography
                    sx={{
                      fontWeight: 600,
                      mb: 1
                    }}>
                    03. Number of Questions
                  </Typography>

                  <Typography
                    variant="body2"
                    sx={{
                      color: "text.secondary",
                      mb: 1.5
                    }}>
                    Decide how many questions you want in this session.
                  </Typography>

                  <Stack direction="row" sx={{ gap: 1.5, flexWrap: "wrap" }}>
                    {options.interview.counts.map((item) => {
                      const selected = numberOfQuestions === item;

                      return (
                        <Paper className={`liquid-glass liquid-glass-panel${selected ? " option-selected" : ""}`}
                          key={item}
                          variant="outlined"
                          onClick={() => setNumberOfQuestions(item)}
                          role="button"
                          tabIndex={0}
                          aria-pressed={selected}
                          onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === " ") {
                              event.preventDefault();
                              setNumberOfQuestions(item);
                            }
                          }}
                          sx={{
                            flex: "1 1 90px",
                            p: 2,
                            cursor: "pointer",
                            borderRadius: 2.5,
                            borderWidth: selected ? 2 : 1,
                            borderColor: selected ? "rgba(33,23,71,0.7)" : "rgba(120,98,199,0.16)",
                            boxShadow: selected ? "0 0 18px -6px rgba(33,23,71,0.45)" : "none",
                            bgcolor: selected ? "rgba(120,98,199,0.14)" : "var(--lg-fill)",
                            "&:hover": {
                              borderColor: "#A18BD9",
                            },
                          }}
                        >
                          <Typography
                            variant="h5"
                            sx={{ color: selected ? "secondary.main" : "text.primary",
                              fontWeight: 500
                            }}
                          >
                            {item}
                          </Typography>
                          <Typography variant="body2" sx={{
                            color: "text.secondary"
                          }}>
                            Questions
                          </Typography>
                        </Paper>
                      );
                    })}
                  </Stack>
                </Box>

                <Divider />

                <Box>
                  <Typography sx={{ fontWeight: 600, mb: 1 }}>04. Session options</Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: "text.secondary",
                      mb: 1.5
                    }}>
                    Choose written or multiple-choice questions, a target role or company, and practice or a timed mock.
                  </Typography>
                  <Grid container spacing={1.5}>
                    <Grid size={12}>
                      <GlassSelect label="Question format" icon={FormatListBulletedRoundedIcon} value={format} onChange={setFormat} options={options.interview.formats} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <GlassSelect label="Target role" icon={WorkRoundedIcon} value={role} onChange={setRole} options={options.interview.roles} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <GlassSelect label="Company preference" icon={BusinessRoundedIcon} value={company} onChange={setCompany} options={options.interview.companies} />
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
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <GlassSelect label="Mode" icon={SchoolRoundedIcon} value={mode} onChange={setMode} options={options.interview.modes} />
                    </Grid>
                  </Grid>
                </Box>

                <Button
                  variant="contained"
                  size="large"
                  fullWidth
                  endIcon={<AutoAwesomeRoundedIcon />}
                  onClick={handleStart}
                  disabled={loading}
                  sx={{
                    py: 1.5,
                    mt: 1,
                    borderRadius: 2.5,
                    fontSize: 16,
                    fontWeight: 500,
                    textTransform: "none",
                    boxShadow: "0 8px 20px rgba(120,98,199,0.2)",
                  }}
                >
                  Generate Interview
                </Button>
              </Stack>
            </Paper>

            {/* HOW IT WORKS */}
            <Paper className="liquid-glass liquid-glass-panel"
              elevation={0}
              sx={{
                mt: 3,
                p: 3,
                borderRadius: 3,
                border: "1px solid rgba(120,98,199,0.16)",
                bgcolor: "transparent",
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 500,
                  mb: 2
                }}>
                How It Works
              </Typography>

              <Stack
                direction={{ xs: "column", md: "row" }}
                spacing={2}
                divider={<Divider orientation="vertical" flexItem />}
              >
                <Stack direction="row" spacing={1.5} sx={{
                  flex: 1
                }}>
                  <AutoAwesomeRoundedIcon color="primary" />
                  <Box>
                    <Typography sx={{
                      fontWeight: 600
                    }}>Generate</Typography>
                    <Typography variant="body2" sx={{
                      color: "text.secondary"
                    }}>
                      You get a set of questions based on your selections.
                    </Typography>
                  </Box>
                </Stack>

                <Stack direction="row" spacing={1.5} sx={{
                  flex: 1
                }}>
                  <PsychologyRoundedIcon color="primary" />
                  <Box>
                    <Typography sx={{
                      fontWeight: 600
                    }}>Answer</Typography>
                    <Typography variant="body2" sx={{
                      color: "text.secondary"
                    }}>
                      Write your answers or choose from four options.
                    </Typography>
                  </Box>
                </Stack>

                <Stack direction="row" spacing={1.5} sx={{
                  flex: 1
                }}>
                  <EmojiEventsRoundedIcon color="primary" />
                  <Box>
                    <Typography sx={{
                      fontWeight: 600
                    }}>Improve</Typography>
                    <Typography variant="body2" sx={{
                      color: "text.secondary"
                    }}>
                      Review your score, feedback and model answers.
                    </Typography>
                  </Box>
                </Stack>
              </Stack>
            </Paper>
          </>
        )}

        {/* INTERVIEW QUESTIONS */}
        {id && !loading && interview && (
          <>
            <Paper className="liquid-glass liquid-glass-panel"
              elevation={0}
              sx={{
                p: { xs: 2.5, md: 3.5 },
                mb: 3,
                borderRadius: 3,
                border: "1px solid rgba(120,98,199,0.16)",
                bgcolor: "transparent",
              }}
            >
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                sx={{
                  justifyContent: "space-between"
                }}
              >
                <Box>
                  <Typography
                    variant="overline"
                    color="primary"
                    sx={{
                      fontWeight: 500,
                      letterSpacing: 1.3
                    }}>
                    {completed ? "INTERVIEW COMPLETED" : "YOUR PRACTICE SESSION"}
                  </Typography>

                  <Typography variant="h5" sx={{
                    fontWeight: 500
                  }}>
                    {interview.subject || "Technical Interview"}
                  </Typography>

                  <Typography
                    sx={{
                      color: "text.secondary",
                      mt: 1
                    }}>
                    Difficulty: {interview.difficulty || "Not specified"}
                    {interview.role && interview.role !== "Any role" ? ` · ${interview.role}` : ""}
                    {interview.company && interview.company !== "Any company" ? ` · ${interview.company}` : ""}
                    {interview.mode ? ` · ${interview.mode === "practice" ? "Practice" : "Mock interview"}` : ""}
                  </Typography>
                </Box>

                <Stack
                  direction="row"
                  spacing={1}
                  sx={{
                    alignItems: "center",
                    flexWrap: "wrap"
                  }}>
                  <Chip
                    icon={<AssignmentRoundedIcon />}
                    label={`${interview.questions.length} Questions`}
                    color="primary"
                    variant="outlined"
                  />

                  <Chip
                    label={completed ? "Completed" : "In Progress"}
                    color={completed ? "success" : "warning"}
                  />
                  {!completed && interview.deadline && (
                    <CountdownTimer
                      deadline={interview.deadline}
                      serverTime={interview.serverTime}
                      onExpire={() => {
                        setTimeUpFor(interview._id);
                        handleSubmit({ timeUp: true });
                      }}
                    />
                  )}
                </Stack>
              </Stack>
            </Paper>

            {completed && (
              <Paper className="liquid-glass liquid-glass-panel"
                elevation={0}
                sx={{
                  mb: 3,
                  p: { xs: 3, md: 4 },
                  borderRadius: 3,
                  border: "1px solid rgba(88,175,143,0.4)",
                  bgcolor: "rgba(54,147,116,0.14)",
                }}
              >
                <Stack
                  direction="row"
                  spacing={1.5}
                  sx={{
                    alignItems: "center",
                    mb: 2
                  }}>
                  <EmojiEventsRoundedIcon
                    sx={{ color: "#306451", fontSize: 32 }}
                  />

                  <Typography variant="h5" sx={{
                    fontWeight: 500
                  }}>
                    Interview Results
                  </Typography>
                </Stack>

                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 500,
                    color: "success.main"
                  }}>
                  {interview.totalScore} / {interview.questions.length * 10}
                </Typography>

                <Typography
                  sx={{
                    color: "text.secondary",
                    mt: 1
                  }}>
                  Review each question's feedback and suggested answer to
                  identify what you know and what you need to improve.
                </Typography>
              </Paper>
            )}

            <Notices items={interview.notices} />
            {completed && interview.questions.some((item) => item.evaluation === "basic") && (
              <Button onClick={handleRetryFeedback} disabled={retrying} className="liquid-glass-button-secondary" startIcon={<AutoAwesomeRoundedIcon />} sx={{ mb: 3, px: 2.25 }}>
                {retrying ? "Asking the AI..." : "Try AI feedback again"}
              </Button>
            )}

            {!completed && (
              <Box sx={{ mb: 2.5 }}>
                <QuestionNumbers states={questionStates} current={stepIndex} onGo={goTo} />
              </Box>
            )}

            <Stack spacing={2.5}>
              {interview.questions.map((question, index) => {
                if (!completed && index !== stepIndex) return null;
                const mcq = question.type === "mcq";
                const check = checks[index] || (question.checked ? question : null);

                return (
                  <Paper
                    key={question._id}
                    ref={completed ? undefined : cardRef}
                    className="liquid-glass liquid-glass-panel"
                    elevation={0}
                    sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 3, border: "1px solid rgba(120,98,199,0.16)", scrollMarginTop: 90 }}
                  >
                    <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1, mb: 2 }}>
                      <Typography component="h3" sx={{ fontFamily: "inherit", fontSize: "1rem", fontWeight: 700, color: colors.highlightSoft }}>
                        Question {index + 1} of {interview.questions.length} · {mcq ? "Multiple choice" : "Written answer"}
                      </Typography>
                      <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1 }}>
                        {question.topic !== interview.subject && <Chip size="small" variant="outlined" label={question.topic} />}
                        <Chip size="small" variant="outlined" label={question.difficulty} />
                        {completed && (
                          <Chip size="small" label={`${question.score} / 10`} color={question.score >= 7 ? "success" : question.score >= 5 ? "warning" : "error"} />
                        )}
                      </Stack>
                    </Stack>

                    <QuestionText text={question.question} technical />

                    {mcq && (
                      <>
                        <OptionList
                          name={`technical-${question._id}`}
                          options={question.options}
                          value={completed ? question.selectedAnswer : check?.selectedAnswer ?? answers[question._id]}
                          answer={completed ? question.correctAnswer : check?.correctAnswer}
                          disabled={timeUp || submitting}
                          onChange={(option) => setAnswer(question._id, option)}
                        />
                        {interview.mode === "practice" && !completed && !check && (
                          <Button
                            onClick={() => checkAnswer(index, question)}
                            disabled={answers[question._id] === undefined || checking}
                            className="liquid-glass-button-secondary"
                            startIcon={<FactCheckRoundedIcon />}
                            sx={{ mt: 2, px: 2 }}
                          >
                            {checking ? "Checking..." : "Check answer"}
                          </Button>
                        )}
                        {(completed || check) && (
                          <Verdict
                            options={question.options}
                            selected={(check || question).selectedAnswer}
                            answer={(check || question).correctAnswer}
                            explanation={(check || question).explanation}
                          />
                        )}
                      </>
                    )}

                    {!mcq && completed && (
                      <Stack spacing={2.5}>
                        <WrittenFeedback question={question} />
                        <Divider />
                        <TechnicalModelAnswer question={question} />
                      </Stack>
                    )}

                    {!mcq && !completed && (
                      <Box>
                        <TextField
                          label="Write your answer"
                          placeholder="Explain your answer in your own words..."
                          value={answers[question._id] ?? ""}
                          onChange={(event) => setAnswer(question._id, event.target.value)}
                          multiline
                          minRows={5}
                          fullWidth
                          disabled={timeUp || submitting}
                          helperText={`${countWords(answers[question._id] ?? "")} words`}
                          slotProps={{ htmlInput: { maxLength: 10000 } }}
                          sx={fieldStyles}
                        />
                        {interview.mode === "practice" && preferences?.showHints !== false && (
                          <Box sx={{ mt: 1.5 }}>
                            {!hints[index]?.keyPoints && (
                              <Button
                                onClick={() => showHint(index)}
                                disabled={hints[index]?.loading}
                                startIcon={<LightbulbRoundedIcon />}
                                className="liquid-glass-button-secondary"
                                sx={{ px: 2 }}
                              >
                                {hints[index]?.loading ? "Loading..." : "Show key points"}
                              </Button>
                            )}
                            {hints[index]?.error && (
                              <Typography sx={{ mt: 1, color: colors.warning }}>{hints[index].error}</Typography>
                            )}
                            {hints[index]?.keyPoints && (
                              <Section title="A good answer covers:" tone="violet"><PointList items={hints[index].keyPoints} /></Section>
                            )}
                          </Box>
                        )}
                      </Box>
                    )}

                    {!completed && <StepButtons current={stepIndex} count={interview.questions.length} onGo={goTo} />}
                  </Paper>
                );
              })}
            </Stack>

            {!completed && (
              <Button
                variant="contained"
                size="large"
                fullWidth
                endIcon={<SendRoundedIcon />}
                sx={{
                  mt: 3,
                  py: 1.5,
                  borderRadius: 2.5,
                  fontWeight: 500,
                  fontSize: 16,
                  textTransform: "none",
                }}
                onClick={() => handleSubmit()}
                disabled={submitting}
              >
                {submitting ? "Evaluating Your Answers..." : "Submit Answers"}
              </Button>
            )}
          </>
        )}

        <Button
          startIcon={<ArrowBackRoundedIcon />}
          onClick={() => navigate("/interview")}
          sx={{
            mt: 3,
            fontWeight: 600,
            textTransform: "none",
          }}
        >
          Back to Interviews
        </Button>
      </Container>
    </Box>
  );
}
