
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Stack,
  Typography,
} from "@mui/material";

import { useNavigate } from "react-router-dom";

import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import CodeRoundedIcon from "@mui/icons-material/CodeRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import DescriptionRoundedIcon from "@mui/icons-material/DescriptionRounded";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";

import { useCodingHistory } from "../coding";
import { colors } from "../../../theme/tokens";

export default function CodingHistory() {
  const navigate = useNavigate();

  const {
    problems,
    attempts,
    loading,
    error,
    success,
    handleDeleteAttempt,
    handleDeleteProblem,
  } = useCodingHistory();

  if (loading) {
    return (
      <Container sx={{ py: 8, textAlign: "center" }}>
        <CircularProgress />
        <Typography
          sx={{
            color: "text.secondary",
            mt: 2
          }}>
          Loading your coding history...
        </Typography>
      </Container>
    );
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "transparent", pb: 6 }}>
      <Container maxWidth="lg" sx={{ pt: { xs: 3, md: 5 } }}>
        <Box className="liquid-glass liquid-glass-panel liquid-glow"
          sx={{
            p: { xs: 3, md: 4 },
            mb: 4,
            borderRadius: 4,
            color: colors.text,
          }}
        >
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{
              alignItems: { xs: "flex-start", sm: "center" },
              justifyContent: "space-between"
            }}>
            <Box>
              <Chip
                icon={<HistoryRoundedIcon />}
                label="YOUR PROGRESS"
                sx={{
                  mb: 2,
                  color: colors.text,
                  bgcolor: "rgba(120,98,199,0.12)",
                }}
              />
              <Typography variant="h4" sx={{
                fontWeight: 500
              }}>
                Coding History
              </Typography>
              <Typography sx={{ mt: 1, color: colors.textSecondary }}>
                Review your generated problems and saved coding attempts.
              </Typography>
            </Box>

            <Button
              variant="contained"
              startIcon={<ArrowBackRoundedIcon />}
              onClick={() => navigate("/coding")}
              sx={{
                alignSelf: { xs: "flex-start", sm: "center" },
                flexShrink: 0,
                textTransform: "none",
                fontWeight: 600,
                "&:hover": { bgcolor: "rgba(120,98,199,0.18)" },
              }}
            >
              Coding Practice
            </Button>
          </Stack>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}

        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ mb: 4 }}>
          <Card className="liquid-glass liquid-glass-panel"
            elevation={0}
            sx={{
              flex: 1,
              border: "1px solid rgba(120,98,199,0.16)",
              borderRadius: 3,
            }}
          >
            <CardContent sx={{ display: "flex", gap: 2, alignItems: "center" }}>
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
                <CodeRoundedIcon />
              </Box>
              <Box>
                <Typography variant="h5" sx={{
                  fontWeight: 500
                }}>
                  {problems.length}
                </Typography>
                <Typography variant="body2" sx={{
                  color: "text.secondary"
                }}>
                  Generated Questions
                </Typography>
              </Box>
            </CardContent>
          </Card>

          <Card className="liquid-glass liquid-glass-panel"
            elevation={0}
            sx={{
              flex: 1,
              border: "1px solid rgba(120,98,199,0.16)",
              borderRadius: 3,
            }}
          >
            <CardContent sx={{ display: "flex", gap: 2, alignItems: "center" }}>
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: 2.5,
                  bgcolor: "rgba(54,147,116,0.14)",
                  color: "#306451",
                }}
              >
                <CheckCircleOutlineRoundedIcon />
              </Box>
              <Box>
                <Typography variant="h5" sx={{
                  fontWeight: 500
                }}>
                  {attempts.length}
                </Typography>
                <Typography variant="body2" sx={{
                  color: "text.secondary"
                }}>
                  Saved Attempts
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Stack>

        {!error && problems.length === 0 && attempts.length === 0 && (
          <Card className="liquid-glass liquid-glass-panel"
            elevation={0}
            sx={{
              p: 4,
              mb: 4,
              textAlign: "center",
              border: "1px dashed rgba(120,98,199,0.16)",
              borderRadius: 3,
            }}
          >
            <HistoryRoundedIcon
              sx={{ fontSize: 48, color: colors.textSecondary, mb: 1 }}
            />
            <Typography variant="h6" sx={{
              fontWeight: 500
            }}>
              No coding history yet
            </Typography>
            <Typography
              sx={{
                color: "text.secondary",
                mt: 1
              }}>
              Generate coding questions and save your attempts to see your
              progress here.
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate("/coding")}
              sx={{ mt: 2, textTransform: "none" }}
            >
              Start Practising
            </Button>
          </Card>
        )}

        {problems.length > 0 && (
          <Box sx={{ mb: 5 }}>
            <Stack
              direction="row"
              spacing={1.5}
              sx={{
                alignItems: "center",
                mb: 2.5
              }}>
              <CodeRoundedIcon color="primary" />
              <Typography variant="h5" sx={{
                fontWeight: 500
              }}>
                Generated Questions
              </Typography>
            </Stack>

            <Stack spacing={2}>
              {problems.map((problem, index) => (
                <Card className="liquid-glass liquid-glass-panel"
                  key={problem._id}
                  elevation={0}
                  sx={{
                    border: "1px solid rgba(120,98,199,0.16)",
                    borderRadius: 3,
                    transition: "0.2s",
                    "&:hover": {
                      borderColor: "rgba(120,98,199,0.38)",
                      boxShadow: "0 10px 25px rgba(120,98,199,0.06)",
                    },
                  }}
                >
                  <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      spacing={2}
                      sx={{
                        justifyContent: "space-between"
                      }}
                    >
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          variant="overline"
                          color="primary"
                          sx={{
                            fontWeight: 500
                          }}
                        >
                          QUESTION {index + 1}
                        </Typography>
                        <Typography variant="h6" sx={{
                          fontWeight: 500
                        }}>
                          {problem.title}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{
                            color: "text.secondary",
                            mt: 1
                          }}>
                          {problem.topic} · {problem.difficulty} ·{" "}
                          {problem.language}
                        </Typography>
                      </Box>

                      <Chip
                        label={problem.difficulty || "Practice"}
                        color="primary"
                        variant="outlined"
                        sx={{ alignSelf: { xs: "flex-start", sm: "center" } }}
                      />
                    </Stack>

                    <Typography
                      sx={{
                        color: "text.secondary",
                        mt: 2,
                        lineHeight: 1.8,
                        display: "-webkit-box",
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden"
                      }}>
                      {problem.problemStatement}
                    </Typography>

                    <Divider sx={{ my: 2 }} />

                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      spacing={1.5}
                    >
                      <Button
                        variant="contained"
                        endIcon={<ArrowForwardRoundedIcon />}
                        onClick={() =>
                          navigate(`/coding/problem/${problem._id}`)
                        }
                        sx={{ textTransform: "none", fontWeight: 600 }}
                      >
                        Open Question
                      </Button>

                      <Button
                        color="error"
                        variant="outlined"
                        startIcon={<DeleteOutlineRoundedIcon />}
                        onClick={() => handleDeleteProblem(problem._id)}
                        sx={{ textTransform: "none" }}
                      >
                        Delete Question
                      </Button>
                    </Stack>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          </Box>
        )}

        {attempts.length > 0 && (
          <Box>
            <Stack
              direction="row"
              spacing={1.5}
              sx={{
                alignItems: "center",
                mb: 2.5
              }}>
              <DescriptionRoundedIcon color="success" />
              <Typography variant="h5" sx={{
                fontWeight: 500
              }}>
                Saved Attempts
              </Typography>
            </Stack>

            <Stack spacing={2}>
              {attempts.map((attempt) => {
                const problemId =
                  attempt.problem?._id || attempt.problem;

                return (
                  <Card className="liquid-glass liquid-glass-panel"
                    key={attempt._id}
                    elevation={0}
                    sx={{
                      border: "1px solid rgba(120,98,199,0.16)",
                      borderRadius: 3,
                    }}
                  >
                    <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
                      <Typography variant="h6" sx={{
                        fontWeight: 500
                      }}>
                        {attempt.problem?.title || "Saved Coding Attempt"}
                      </Typography>

                      <Typography
                        variant="body2"
                        sx={{
                          color: "text.secondary",
                          mt: 1
                        }}>
                        Language: {attempt.language || "Not specified"}
                      </Typography>

                      {attempt.createdAt && (
                        <Typography
                          variant="caption"
                          sx={{
                            color: "text.secondary",
                            display: "block",
                            mt: 1
                          }}>
                          Saved: {new Date(attempt.createdAt).toLocaleString()}
                        </Typography>
                      )}

                      <Divider sx={{ my: 2 }} />

                      <Stack
                        direction={{ xs: "column", sm: "row" }}
                        spacing={1.5}
                      >
                        <Button
                          variant="contained"
                          disabled={!problemId}
                          onClick={() =>
                            navigate(`/coding/problem/${problemId}`)
                          }
                          sx={{ textTransform: "none", fontWeight: 600 }}
                        >
                          View Question and Attempt
                        </Button>

                        <Button
                          color="error"
                          variant="outlined"
                          startIcon={<DeleteOutlineRoundedIcon />}
                          onClick={() => handleDeleteAttempt(attempt._id)}
                          sx={{ textTransform: "none" }}
                        >
                          Delete Attempt
                        </Button>
                      </Stack>
                    </CardContent>
                  </Card>
                );
              })}
            </Stack>
          </Box>
        )}
      </Container>
    </Box>
  );
}
