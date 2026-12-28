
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
  Typography,
} from "@mui/material";

import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import EmojiEventsRoundedIcon from "@mui/icons-material/EmojiEventsRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import RestartAltRoundedIcon from "@mui/icons-material/RestartAltRounded";
import QuizRoundedIcon from "@mui/icons-material/QuizRounded";

import { Link, useSearchParams } from "react-router-dom";
import { useEffect, useRef, useState } from "react";

import { useAptitude } from "../services/aptitude";
import ModuleHeader from "../../../components/ui/ModuleHeader";
import GlassSelect from "../../../components/ui/GlassSelect";
import CountdownTimer from "../../../components/ui/CountdownTimer";
import { modules } from "../../../components/layout/navConfig";
import usePracticeOptions, { formatMinutes } from "../../../hooks/usePracticeOptions";
import { useAuth } from "../../auth/context/authContext";
import { colors } from "../../../theme/tokens";
import OptionList from "../../../components/questions/OptionList";
import QuestionText from "../../../components/questions/QuestionText";
import { QuestionNumbers, StepButtons } from "../../../components/questions/QuestionNavigator";
import { Notices, Verdict } from "../../../components/questions/AnswerDetails";
import { useQuestionStep } from "../../../components/questions/format";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import SpeedRoundedIcon from "@mui/icons-material/SpeedRounded";
import FormatListNumberedRoundedIcon from "@mui/icons-material/FormatListNumberedRounded";
import SchoolRoundedIcon from "@mui/icons-material/SchoolRounded";
import TimerRoundedIcon from "@mui/icons-material/TimerRounded";
import FactCheckRoundedIcon from "@mui/icons-material/FactCheckRounded";

const LEVEL_COLOR = { Easy: "success", Medium: "warning", Hard: "error" };

export default function Aptitude() {
  const resultRef = useRef(null);
  const [searchParams] = useSearchParams();

  const initialQuizId = searchParams.get("quizId") || "";
  const { preferences } = useAuth();

  const {
    topic,
    setTopic,
    difficulty,
    setDifficulty,
    numberOfQuestions,
    setNumberOfQuestions,
    quiz,
    result,
    answers,
    loading,
    error,
    generateAptitudeQuiz,
    selectAnswer,
    submitAptitudeQuiz,
    startNewQuiz,
    history,
    historyLoading,
    openQuiz,
    deleteQuiz,
    questionType,
    setQuestionType,
    mode,
    setMode,
    timeLimit,
    setTimeLimit,
    checked,
    checking,
    checkAnswer,
  } = useAptitude(
    initialQuizId,
    preferences
      ? {
          difficulty: preferences.difficulty,
          numberOfQuestions: preferences.aptitudeQuestions,
          mode: preferences.practiceMode,
          timeLimit: preferences.timeLimit,
        }
      : {}
  );
  const options = usePracticeOptions();
  // Time-up is remembered per quiz, so a new quiz starts unlocked.
  const [timeUpFor, setTimeUpFor] = useState(null);
  const timeUp = Boolean(quiz?._id) && timeUpFor === quiz._id;

  useEffect(() => {
    if (result) {
      resultRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [result]);

  const answeredCount = quiz
    ? quiz.questions.filter(
        (question) => answers[question.index] !== undefined
      ).length
    : 0;

  const progress = quiz?.totalQuestions
    ? (answeredCount / quiz.totalQuestions) * 100
    : 0;

  const { stepIndex, goTo, cardRef } = useQuestionStep(quiz?.questions.length || 0, quiz?._id);
  const question = quiz?.questions[stepIndex];
  const check = question && checked[question.index];
  const questionStates = (quiz?.questions || []).map((item) => {
    if (checked[item.index]) return checked[item.index].correct ? "correct" : "wrong";
    return answers[item.index] === undefined ? "open" : "answered";
  });
  const skippedCount = result ? result.questions.filter((item) => item.selectedAnswer === null).length : 0;
  const wrongCount = result ? result.totalQuestions - result.score - skippedCount : 0;

  const scorePercentage = Number(result?.percentage || 0);

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "transparent", pb: 7 }}>
      <Container maxWidth="xl" sx={{ py: { xs: 2.5, md: 4 } }}>
        {/* MODULE HEADER */}
        <ModuleHeader
          module={modules.aptitude}
          eyebrow="Learning module"
          title="Aptitude Practice"
          facts={["Quantitative, logical and verbal", "Practice or timed test mode", "Explanations for every answer"]}
          actions={
            <Button
              component={Link}
              to="/explore"
              className="liquid-glass-button-secondary"
              endIcon={<ArrowForwardRoundedIcon />}
              sx={{ px: 2.25 }}
            >
              Explore modules
            </Button>
          }
        />

        {/* ERROR MESSAGE */}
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
              p: 4,
              mb: 3,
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
              Please wait while your request is processed...
            </Typography>
          </Paper>
        )}

        {/* QUIZ GENERATOR */}
        {!quiz && !result && (
          <Box
            component="form"
            onSubmit={(event) => {
              event.preventDefault();
              generateAptitudeQuiz();
            }}
            className="liquid-glass liquid-glass-card"
            aria-labelledby="aptitude-setup-title"
            sx={{ p: { xs: 2.5, md: 3.5 }, borderRadius: "26px", mb: 3 }}
          >
            <Typography id="aptitude-setup-title" component="h2" sx={{ fontSize: "1.9rem", fontWeight: 600, lineHeight: 1.1 }}>
              Set up your quiz
            </Typography>
            <Typography sx={{ color: colors.textSecondary, fontSize: "1.05rem", mb: 2.5 }}>
              The topic, difficulty and question type shape the questions; the mode and time limit shape how you take it.
            </Typography>

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <GlassSelect
                  label="Topic"
                  icon={CategoryRoundedIcon}
                  value={topic}
                  onChange={setTopic}
                  options={options.aptitude.categories.map((group) => ({ group: group.category, options: group.topics }))}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <GlassSelect label="Difficulty" icon={SpeedRoundedIcon} value={difficulty} onChange={setDifficulty} options={options.difficulties} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <GlassSelect
                  label="Number of questions"
                  icon={FormatListNumberedRoundedIcon}
                  value={numberOfQuestions}
                  onChange={(value) => setNumberOfQuestions(Number(value))}
                  options={options.aptitude.counts.map((value) => ({ value, label: `${value} questions` }))}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <GlassSelect label="Question type" icon={QuizRoundedIcon} value={questionType} onChange={setQuestionType} options={options.aptitude.questionTypes} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <GlassSelect
                  label="Mode"
                  icon={SchoolRoundedIcon}
                  value={mode}
                  onChange={setMode}
                  options={[
                    { value: "practice", label: "Practice mode", description: "Check each answer and see its explanation right away" },
                    { value: "test", label: "Test mode", description: "Answers and score only at the end" },
                  ]}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <GlassSelect
                  label="Time limit"
                  icon={TimerRoundedIcon}
                  value={timeLimit}
                  onChange={(value) => setTimeLimit(Number(value))}
                  options={options.timeLimits.map((value) => ({ value, label: formatMinutes(value) }))}
                />
              </Grid>
            </Grid>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mt: 3, alignItems: { sm: "center" } }}>
              <Button
                type="submit"
                className="liquid-glass-button"
                disabled={loading}
                startIcon={<QuizRoundedIcon />}
                sx={{ px: 3, py: 1.3, fontSize: "1.08rem" }}
              >
                {loading ? "Generating..." : "Generate quiz"}
              </Button>
              <Typography sx={{ color: colors.textMuted, fontSize: "0.98rem" }}>
                {numberOfQuestions} {difficulty.toLowerCase()} {questionType.toLowerCase()} questions on {topic},{" "}
                {mode === "test" ? "test" : "practice"} mode, {formatMinutes(timeLimit).toLowerCase()}.
              </Typography>
            </Stack>
          </Box>
        )}

        {/* ACTIVE QUIZ */}
        {quiz && !result && (
          <Box>
            <Paper className="liquid-glass liquid-glass-panel"
              elevation={0}
              sx={{
                p: { xs: 2.5, md: 3 },
                mb: 3,
                borderRadius: 3.5,
                border: "1px solid rgba(120,98,199,0.16)",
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
                  <Typography variant="overline" color="primary" sx={{
                    fontWeight: 500
                  }}>
                    YOUR ACTIVE QUIZ
                  </Typography>

                  <Typography variant="h5" sx={{
                    fontWeight: 500
                  }}>
                    {quiz.topic}
                  </Typography>

                  <Typography
                    sx={{
                      color: "text.secondary",
                      mt: 0.5
                    }}>
                    {quiz.difficulty} Difficulty · {quiz.totalQuestions} Questions · {quiz.questionType || "Mixed"} ·{" "}
                    {quiz.mode === "practice" ? "Practice mode" : "Test mode"}
                  </Typography>
                </Box>

                <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap", rowGap: 1 }}>
                  {quiz.deadline && (
                    <CountdownTimer
                      deadline={quiz.deadline}
                      serverTime={quiz.serverTime}
                      onExpire={() => {
                        setTimeUpFor(quiz._id);
                        submitAptitudeQuiz();
                      }}
                    />
                  )}
                  <Chip
                    label={`${answeredCount}/${quiz.totalQuestions} Answered`}
                    color="primary"
                    variant="outlined"
                  />
                  <Chip
                    label={`${Math.round(progress)}%`}
                    color={progress === 100 ? "success" : "default"}
                  />
                </Stack>
              </Stack>

              <Box
                sx={{
                  mt: 2.5,
                  height: 8,
                  bgcolor: "var(--lg-fill)",
                  borderRadius: 5,
                  overflow: "hidden",
                }}
              >
                <Box
                  sx={{
                    width: `${progress}%`,
                    height: "100%",
                    bgcolor: "#A18BD9",
                    borderRadius: 5,
                    transition: "width .3s ease",
                  }}
                />
              </Box>
            </Paper>

            <Notices items={quiz.notices} />

            <Box sx={{ mb: 2.5 }}>
              <QuestionNumbers states={questionStates} current={stepIndex} onGo={goTo} />
            </Box>

            <Paper
              ref={cardRef}
              className="liquid-glass liquid-glass-panel"
              elevation={0}
              sx={{ p: { xs: 2.5, md: 3.5 }, borderRadius: 3.5, border: "1px solid rgba(120,98,199,0.16)", scrollMarginTop: 90 }}
            >
              <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 2, gap: 1 }}>
                <Typography component="h2" sx={{ fontFamily: "inherit", fontSize: "1rem", fontWeight: 700, color: colors.highlightSoft }}>
                  Question {stepIndex + 1} of {quiz.totalQuestions}
                </Typography>
                <Chip size="small" variant="outlined" label={question.difficulty} color={LEVEL_COLOR[question.difficulty] || "default"} />
              </Stack>

              <QuestionText text={question.question} />

              <OptionList
                key={question.index}
                name={`question-${question.index}`}
                options={question.options}
                value={check?.selectedAnswer ?? answers[question.index]}
                answer={check?.correctAnswer}
                disabled={loading || timeUp}
                onChange={(option) => selectAnswer(question.index, option)}
              />

              {quiz.mode === "practice" && !check && (
                <Button
                  onClick={() => checkAnswer(question.index)}
                  disabled={answers[question.index] === undefined || checking === question.index || timeUp}
                  className="liquid-glass-button-secondary"
                  startIcon={<FactCheckRoundedIcon />}
                  sx={{ mt: 2, px: 2 }}
                >
                  {checking === question.index ? "Checking..." : "Check answer"}
                </Button>
              )}
              {check && <Verdict options={question.options} selected={check.selectedAnswer} answer={check.correctAnswer} explanation={check.explanation} />}

              <StepButtons current={stepIndex} count={quiz.totalQuestions} onGo={goTo} />
            </Paper>

            <Paper className="liquid-glass liquid-glass-panel"
              elevation={0}
              sx={{
                mt: 3,
                p: { xs: 2.5, md: 3 },
                borderRadius: 3,
                border: "1px solid rgba(120,98,199,0.16)",
              }}
            >
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                sx={{
                  justifyContent: "space-between",
                  alignItems: { xs: "stretch", sm: "center" }
                }}>
                <Box>
                  <Typography sx={{
                    fontWeight: 500
                  }}>
                    Ready to submit?
                  </Typography>
                  <Typography variant="body2" sx={{
                    color: "text.secondary"
                  }}>
                    {answeredCount === quiz.totalQuestions
                      ? "You answered every question."
                      : `${quiz.totalQuestions - answeredCount} not answered yet. These will score 0.`}
                  </Typography>
                </Box>

                <Button
                  variant="contained"
                  size="large"
                  onClick={submitAptitudeQuiz}
                  disabled={loading}
                  sx={{
                    px: 4,
                    py: 1.3,
                    borderRadius: 2.5,
                    fontWeight: 500,
                    textTransform: "none",
                    background: "linear-gradient(110deg, #A18BD9, #A18BD9)",
                  }}
                >
                  {loading ? "Submitting..." : "Submit Quiz"}
                </Button>
              </Stack>
            </Paper>
          </Box>
        )}

        {/* QUIZ RESULTS */}
        {result && (
          <Paper className="liquid-glass liquid-glass-panel"
            ref={resultRef}
            elevation={0}
            sx={{
              p: { xs: 2.5, md: 4 },
              borderRadius: 4,
              border: "1px solid rgba(120,98,199,0.16)",
              scrollMarginTop: 24,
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
                <Chip
                  icon={<EmojiEventsRoundedIcon />}
                  label="QUIZ COMPLETED"
                  color="success"
                  variant="outlined"
                  sx={{ mb: 1.5, fontWeight: 600 }}
                />

                <Typography variant="h4" sx={{
                  fontWeight: 500
                }}>
                  Your Results
                </Typography>

                <Typography
                  sx={{
                    color: "text.secondary",
                    mt: 0.5
                  }}>
                  {result.topic} · {result.difficulty}
                </Typography>
              </Box>

              <Button
                variant="contained"
                startIcon={<RestartAltRoundedIcon />}
                onClick={startNewQuiz}
                sx={{
                  borderRadius: 2.5,
                  textTransform: "none",
                  fontWeight: 600,
                }}
              >
                Practise Again
              </Button>
            </Stack>

            <Grid container spacing={2} sx={{ mt: 2, mb: 3 }}>
              <Grid size={{ xs: 12, sm: 4 }}>
                <Box
                  sx={{
                    p: 2.5,
                    height: "100%",
                    textAlign: "center",
                    borderRadius: 3,
                    bgcolor: "rgba(120,98,199,0.14)",
                  }}
                >
                  <Typography
                    variant="h3"
                    color="primary"
                    sx={{
                      fontWeight: 500
                    }}
                  >
                    {result.score}/{result.totalQuestions}
                  </Typography>
                  <Typography
                    sx={{
                      color: "text.secondary",
                      fontWeight: 600
                    }}>
                    Correct Answers
                  </Typography>
                </Box>
              </Grid>

              <Grid size={{ xs: 12, sm: 4 }}>
                <Box
                  sx={{
                    p: 2.5,
                    height: "100%",
                    textAlign: "center",
                    borderRadius: 3,
                    bgcolor: "rgba(54,147,116,0.14)",
                  }}
                >
                  <Typography
                    variant="h3"
                    sx={{
                      fontWeight: 500,
                      color: "success.main"
                    }}>
                    {scorePercentage}%
                  </Typography>
                  <Typography
                    sx={{
                      color: "text.secondary",
                      fontWeight: 600
                    }}>
                    Overall Score
                  </Typography>
                </Box>
              </Grid>

              <Grid size={{ xs: 12, sm: 4 }}>
                <Box
                  sx={{
                    p: 2.5,
                    height: "100%",
                    textAlign: "center",
                    borderRadius: 3,
                    bgcolor: "rgba(120,98,199,0.14)",
                  }}
                >
                  <Typography
                    variant="h3"
                    sx={{
                      fontWeight: 500,
                      color: colors.textSecondary
                    }}>
                    {wrongCount}
                  </Typography>
                  <Typography
                    sx={{
                      color: "text.secondary",
                      fontWeight: 600
                    }}>
                    Incorrect Answers{skippedCount ? `, ${skippedCount} not answered` : ""}
                  </Typography>
                </Box>
              </Grid>
            </Grid>

            <Notices items={result.notices} />
            <Divider sx={{ mb: 3 }} />

            <Typography
              variant="h5"
              sx={{
                fontWeight: 500,
                mb: 2.5
              }}>
              Answer Review
            </Typography>

            <Stack spacing={2.5}>
              {result.questions.map((question, index) => (
                <Box
                  key={question.index ?? index}
                  sx={{
                    p: { xs: 2, md: 3 },
                    borderRadius: 3,
                    border: "1px solid rgba(120,98,199,0.16)",
                  }}
                >
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={1}
                    sx={{
                      justifyContent: "space-between",
                      alignItems: { xs: "flex-start", sm: "center" },
                      mb: 2
                    }}>
                    <Typography sx={{
                      fontWeight: 700
                    }}>
                      Question {index + 1}
                      {question.difficulty ? ` · ${question.difficulty}` : ""}
                    </Typography>

                    <Chip
                      size="small"
                      icon={
                        question.selectedAnswer === question.correctAnswer ? (
                          <CheckCircleRoundedIcon />
                        ) : undefined
                      }
                      label={
                        question.selectedAnswer === question.correctAnswer
                          ? "Correct"
                          : question.selectedAnswer === null
                            ? "Not answered"
                            : "Incorrect"
                      }
                      color={
                        question.selectedAnswer === question.correctAnswer
                          ? "success"
                          : "error"
                      }
                    />
                  </Stack>

                  <QuestionText text={question.question} />
                  <OptionList name={`review-${index}`} options={question.options} value={question.selectedAnswer} answer={question.correctAnswer} />
                  <Verdict options={question.options} selected={question.selectedAnswer} answer={question.correctAnswer} explanation={question.explanation} />
                </Box>
              ))}
            </Stack>

            <Button
              fullWidth
              variant="contained"
              size="large"
              startIcon={<RestartAltRoundedIcon />}
              onClick={startNewQuiz}
              sx={{
                mt: 3,
                py: 1.4,
                borderRadius: 2.5,
                fontWeight: 500,
                textTransform: "none",
                background: "linear-gradient(110deg, #A18BD9, #A18BD9)",
              }}
            >
              Start Another Quiz
            </Button>
          </Paper>
        )}

        {/* APTITUDE HISTORY */}
        <Box component="section" sx={{ mt: 6 }}>
          <Stack
            direction="row"
            spacing={1.5}
            sx={{
              alignItems: "center",
              mb: 1
            }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2.5,
                bgcolor: "rgba(120,98,199,0.14)",
                color: colors.textSecondary,
                display: "grid",
                placeItems: "center",
              }}
            >
              <HistoryRoundedIcon />
            </Box>

            <Box>
              <Typography variant="h5" sx={{
                fontWeight: 500
              }}>
                My Aptitude History
              </Typography>
              <Typography variant="body2" sx={{
                color: "text.secondary"
              }}>
                Review your completed quizzes and previous performance.
              </Typography>
            </Box>
          </Stack>

          {historyLoading && (
            <Box sx={{ py: 3, textAlign: "center" }}>
              <CircularProgress size={28} />
              <Typography
                sx={{
                  color: "text.secondary",
                  mt: 1
                }}>
                Loading your history...
              </Typography>
            </Box>
          )}

          {!historyLoading && history.length === 0 && (
            <Paper className="liquid-glass liquid-glass-panel"
              elevation={0}
              sx={{
                mt: 3,
                p: 4,
                textAlign: "center",
                borderRadius: 3.5,
                border: "1px dashed rgba(120,98,199,0.16)",
                bgcolor: "transparent",
              }}
            >
              <HistoryRoundedIcon
                sx={{ fontSize: 42, color: colors.textSecondary, mb: 1 }}
              />

              <Typography sx={{
                fontWeight: 600
              }}>
                No completed quizzes yet
              </Typography>

              <Typography
                variant="body2"
                sx={{
                  color: "text.secondary",
                  mt: 0.5
                }}>
                Complete your first aptitude quiz and your history will appear here.
              </Typography>
            </Paper>
          )}

          {!historyLoading && history.length > 0 && (
            <Grid container spacing={2.5} sx={{ mt: 1 }}>
              {history.map((item) => {
                const percentage = item.totalQuestions
                  ? Math.round((item.score / item.totalQuestions) * 100)
                  : 0;

                return (
                  <Grid
                    key={item._id}
                    size={{ xs: 12, md: 6, lg: 4 }}
                  >
                    <Paper className="liquid-glass liquid-glass-card liquid-glass-hover"
                      elevation={0}
                      sx={{
                        p: 3,
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        borderRadius: 3.5,
                        border: "1px solid rgba(120,98,199,0.16)",
                        transition: "all .2s ease",
                        "&:hover": {
                          transform: "translateY(-3px)",
                          boxShadow: "0 12px 28px rgba(44,30,120,0.108)",
                          borderColor: "rgba(120,98,199,0.38)",
                        },
                      }}
                    >
                      <Stack
                        direction="row"
                        spacing={1}
                        sx={{
                          justifyContent: "space-between",
                          alignItems: "flex-start"
                        }}>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            variant="h6"
                            sx={{
                              fontWeight: 500,
                              overflowWrap: "anywhere"
                            }}>
                            {item.topic}
                          </Typography>

                          <Typography
                            variant="body2"
                            sx={{
                              color: "text.secondary",
                              mt: 0.5
                            }}>
                            {item.totalQuestions} Questions
                          </Typography>
                        </Box>

                        <Chip
                          size="small"
                          label={item.difficulty}
                          color={
                            item.difficulty === "Easy"
                              ? "success"
                              : item.difficulty === "Hard"
                                ? "error"
                                : "warning"
                          }
                          variant="outlined"
                        />
                      </Stack>

                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          mt: 2.5,
                          p: 2,
                          borderRadius: 2.5,
                          bgcolor: "var(--lg-fill)",
                        }}
                      >
                        <Box>
                          <Typography
                            variant="h4"
                            color="primary"
                            sx={{
                              fontWeight: 500
                            }}
                          >
                            {percentage}%
                          </Typography>
                          <Typography variant="caption" sx={{
                            color: "text.secondary"
                          }}>
                            Score
                          </Typography>
                        </Box>

                        <Box sx={{ textAlign: "right" }}>
                          <Typography variant="h6" sx={{
                            fontWeight: 500
                          }}>
                            {item.score}/{item.totalQuestions}
                          </Typography>
                          <Typography variant="caption" sx={{
                            color: "text.secondary"
                          }}>
                            Correct answers
                          </Typography>
                        </Box>
                      </Box>

                      <Typography
                        variant="caption"
                        sx={{
                          color: "text.secondary",
                          mt: 2,
                          mb: 2
                        }}>
                        Completed:{" "}
                        {item.completedAt
                          ? new Date(item.completedAt).toLocaleDateString()
                          : "Date unavailable"}
                      </Typography>

                      <Divider sx={{ mb: 2 }} />

                      <Stack
                        direction={{ xs: "column", sm: "row" }}
                        spacing={1}
                        sx={{ mt: "auto" }}
                      >
                        <Button
                          variant="contained"
                          fullWidth
                          startIcon={<VisibilityRoundedIcon />}
                          onClick={() => openQuiz(item._id)}
                          sx={{
                            borderRadius: 2,
                            textTransform: "none",
                            fontWeight: 600,
                          }}
                        >
                          Review
                        </Button>

                        <Button
                          variant="outlined"
                          color="error"
                          fullWidth
                          startIcon={<DeleteOutlineRoundedIcon />}
                          onClick={() => deleteQuiz(item._id)}
                          sx={{
                            borderRadius: 2,
                            textTransform: "none",
                            fontWeight: 600,
                          }}
                        >
                          Delete
                        </Button>
                      </Stack>
                    </Paper>
                  </Grid>
                );
              })}
            </Grid>
          )}
        </Box>
      </Container>
    </Box>
  );
}
