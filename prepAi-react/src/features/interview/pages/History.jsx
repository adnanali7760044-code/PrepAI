
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import CodeRoundedIcon from "@mui/icons-material/CodeRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";

import { loadHistory, handleDelete } from "../techInterview";
import { colors } from "../../../theme/tokens";

export default function History() {
  const navigate = useNavigate();

  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  async function fetchHistory() {
    try {
      setLoading(true);
      setError("");

      const data = await loadHistory();
      setInterviews(data);
    } catch (err) {
      setError(err.message || "Could not load interview history.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    loadHistory()
      .then((data) => {
        if (active) setInterviews(data);
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Could not load interview history.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function onDelete(id) {
    if (!window.confirm("Are you sure you want to delete this interview?")) {
      return;
    }

    try {
      setDeletingId(id);
      setError("");

      await handleDelete(id);

      setInterviews((current) =>
        current.filter((interview) => interview._id !== id)
      );
    } catch (err) {
      setError(err.message || "Could not delete the interview.");
    } finally {
      setDeletingId(null);
    }
  }

  function getStatus(status) {
    const value = (status || "In progress").toLowerCase();

    if (value.includes("complete") || value.includes("submitted")) {
      return {
        label: status,
        color: "success",
        background: "rgba(54,147,116,0.14)",
      };
    }

    if (value.includes("progress") || value.includes("pending")) {
      return {
        label: status || "In progress",
        color: "warning",
        background: "rgba(192,144,64,0.14)",
      };
    }

    return {
      label: status || "In progress",
      color: "default",
      background: "var(--lg-fill)",
    };
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "transparent", pb: 7 }}>
      <Container maxWidth="xl" sx={{ py: { xs: 2.5, md: 4 } }}>
        {/* PAGE HEADER */}
        <Paper className="liquid-glass liquid-glass-panel liquid-glow"
          elevation={0}
          sx={{
            position: "relative",
            overflow: "hidden",
            p: { xs: 3, md: 4.5 },
            mb: 4,
            borderRadius: 4,
            color: colors.text,
            boxShadow: "0 18px 45px rgba(120,98,199,0.14)",
          }}
        >
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={3}
            sx={{
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", sm: "center" }
            }}>
            <Box>
              <Chip
                icon={
                  <HistoryRoundedIcon
                    sx={{ color: "#211747 !important" }}
                  />
                }
                label="PREPAI · YOUR ACTIVITY"
                sx={{
                  mb: 2,
                  color: colors.text,
                  bgcolor: "rgba(120,98,199,.13)",
                  fontWeight: 600,
                  letterSpacing: 1,
                }}
              />

              <Typography
                variant="h3"
                component="h1"
                sx={{
                  fontWeight: 500,
                  fontSize: { xs: "2rem", md: "2.65rem" },
                  letterSpacing: "-1px"
                }}>
                Interview History
              </Typography>

              <Typography
                sx={{
                  mt: 1.5,
                  color: "rgba(33,23,71,.84)",
                  lineHeight: 1.8,
                }}
              >
                Revisit your technical interview sessions and continue
                improving your preparation.
              </Typography>
            </Box>

            <Box
              sx={{
                width: 86,
                height: 86,
                flexShrink: 0,
                display: "grid",
                placeItems: "center",
                borderRadius: 3.5,
                bgcolor: "rgba(120,98,199,.13)",
              }}
            >
              <HistoryRoundedIcon sx={{ fontSize: 48 }} />
            </Box>
          </Stack>

          <Button
            startIcon={<ArrowBackRoundedIcon />}
            onClick={() => navigate("/interview")}
            sx={{
              mt: 3,
              color: colors.text,
              border: "1px solid rgba(120,98,199,.4)",
              borderRadius: 2,
              px: 2,
              textTransform: "none",
              fontWeight: 600,
              "&:hover": {
                bgcolor: "rgba(120,98,199,.12)",
                borderColor: "rgba(120,98,199,0.35)",
              },
            }}
          >
            Back to Interviews
          </Button>
        </Paper>

        {/* SUMMARY */}
        <Grid container spacing={2.5} sx={{ mb: 4 }}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Paper className="liquid-glass liquid-glass-panel"
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: 3,
                border: "1px solid rgba(120,98,199,0.16)",
                bgcolor: "transparent",
              }}
            >
              <Stack direction="row" spacing={2} sx={{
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
                  <CodeRoundedIcon />
                </Box>

                <Box>
                  <Typography variant="body2" sx={{
                    color: "text.secondary"
                  }}>
                    Total Interview Sessions
                  </Typography>
                  <Typography variant="h4" sx={{
                    fontWeight: 500
                  }}>
                    {interviews.length}
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <Paper className="liquid-glass liquid-glass-panel"
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: 3,
                border: "1px solid rgba(120,98,199,0.16)",
                bgcolor: "transparent",
              }}
            >
              <Stack direction="row" spacing={2} sx={{
                alignItems: "center"
              }}>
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
                  <TrendingUpRoundedIcon />
                </Box>

                <Box>
                  <Typography variant="body2" sx={{
                    color: "text.secondary"
                  }}>
                    Keep Improving
                  </Typography>
                  <Typography variant="body1" sx={{
                    fontWeight: 600
                  }}>
                    Every session counts
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          </Grid>
        </Grid>

        {/* SECTION TITLE */}
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
            mb: 2.5
          }}>
          <Box>
            <Typography
              variant="overline"
              color="textSecondary"
              sx={{
                fontWeight: 500,
                letterSpacing: 1.5
              }}>
              YOUR PREPARATION
            </Typography>

            <Typography variant="h5" sx={{
              fontWeight: 500
            }}>
              Previous Sessions
            </Typography>
          </Box>

          {!loading && (
            <Chip
              label={`${interviews.length} ${
                interviews.length === 1 ? "Session" : "Sessions"
              }`}
              sx={{
                bgcolor: "rgba(120,98,199,0.14)",
                color: colors.textSecondary,
                fontWeight: 600,
              }}
            />
          )}
        </Stack>

        {/* ERROR */}
        {error && (
          <Alert
            severity="error"
            sx={{ mb: 3, borderRadius: 2 }}
            action={
              <Button
                color="inherit"
                size="small"
                onClick={fetchHistory}
              >
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        )}

        {/* LOADING */}
        {loading ? (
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
              Loading your interview history...
            </Typography>
          </Paper>
        ) : interviews.length === 0 ? (
          /* EMPTY STATE */
          <Paper className="liquid-glass liquid-glass-panel"
            elevation={0}
            sx={{
              p: { xs: 3, md: 6 },
              borderRadius: 3.5,
              border: "1px solid rgba(120,98,199,0.16)",
              textAlign: "center",
              bgcolor: "transparent",
            }}
          >
            <Box
              sx={{
                width: 76,
                height: 76,
                mx: "auto",
                mb: 2.5,
                display: "grid",
                placeItems: "center",
                borderRadius: 4,
                bgcolor: "rgba(120,98,199,0.14)",
                color: colors.textSecondary,
              }}
            >
              <HistoryRoundedIcon sx={{ fontSize: 40 }} />
            </Box>

            <Typography variant="h5" sx={{
              fontWeight: 500
            }}>
              No Interviews Yet
            </Typography>

            <Typography
              sx={{
                color: "text.secondary",
                mt: 1.2,
                mb: 3,
                maxWidth: 450,
                mx: "auto"
              }}>
              Your previous technical interview sessions will appear here.
              Start your first practice session to begin tracking your
              preparation.
            </Typography>

            <Button
              variant="contained"
              endIcon={<ArrowForwardRoundedIcon />}
              onClick={() => navigate("/interview/technical")}
              sx={{
                px: 3,
                py: 1.2,
                borderRadius: 2,
                fontWeight: 600,
                textTransform: "none",
              }}
            >
              Start an Interview
            </Button>
          </Paper>
        ) : (
          /* INTERVIEW CARDS */
          <Stack spacing={2}>
            {interviews.map((interview) => {
              const status = getStatus(interview.status);

              return (
                <Paper className="liquid-glass liquid-glass-panel"
                  key={interview._id}
                  elevation={0}
                  sx={{
                    p: { xs: 2.5, md: 3 },
                    borderRadius: 3,
                    border: "1px solid rgba(120,98,199,0.16)",
                    bgcolor: "transparent",
                    transition: "all .2s ease",
                    "&:hover": {
                      borderColor: "rgba(120,98,199,0.38)",
                      boxShadow: "0 10px 28px rgba(44,30,120,0.09)",
                    },
                  }}
                >
                  <Stack
                    direction={{ xs: "column", md: "row" }}
                    spacing={3}
                    sx={{
                      justifyContent: "space-between"
                    }}
                  >
                    <Box sx={{ flex: 1 }}>
                      <Stack
                        direction="row"
                        spacing={1.5}
                        sx={{
                          alignItems: "center",
                          mb: 1.5
                        }}>
                        <Box
                          sx={{
                            width: 44,
                            height: 44,
                            flexShrink: 0,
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
                          <Typography
                            variant="h6"
                            sx={{
                              fontWeight: 500,
                              lineHeight: 1.4
                            }}>
                            {interview.subject || "Technical Interview"}
                          </Typography>

                          <Typography variant="caption" sx={{
                            color: "text.secondary"
                          }}>
                            Interview session
                          </Typography>
                        </Box>
                      </Stack>

                      <Stack
                        direction="row"
                        spacing={1}
                        useFlexGap
                        sx={{
                          flexWrap: "wrap",
                          mb: 2
                        }}>
                        <Chip
                          label={`Difficulty: ${
                            interview.difficulty || "Not specified"
                          }`}
                          size="small"
                          sx={{
                            bgcolor: "var(--lg-fill)",
                            fontWeight: 650,
                          }}
                        />

                        <Chip
                          label={status.label}
                          size="small"
                          sx={{
                            bgcolor: status.background,
                            fontWeight: 600,
                          }}
                        />
                      </Stack>

                      <Stack
                        direction="row"
                        spacing={1}
                        sx={{
                          alignItems: "center",
                          color: "text.secondary"
                        }}>
                        <CalendarMonthRoundedIcon
                          sx={{ fontSize: 18 }}
                        />

                        <Typography variant="body2">
                          {interview.createdAt
                            ? new Date(interview.createdAt).toLocaleString()
                            : "Date unavailable"}
                        </Typography>
                      </Stack>
                    </Box>

                    <Stack
                      direction={{ xs: "row", md: "column" }}
                      spacing={1.2}
                      sx={{
                        justifyContent: "center",
                        minWidth: { md: 175 },
                      }}
                    >
                      <Button
                        fullWidth
                        variant="contained"
                        startIcon={<PlayArrowRoundedIcon />}
                        endIcon={<ArrowForwardRoundedIcon />}
                        onClick={() =>
                          navigate(
                            `/interview/technical/${interview._id}`
                          )
                        }
                        sx={{
                          py: 1.1,
                          borderRadius: 2,
                          fontWeight: 600,
                          textTransform: "none",
                        }}
                      >
                        Continue
                      </Button>

                      <Button
                        fullWidth
                        color="error"
                        variant="outlined"
                        startIcon={
                          deletingId === interview._id ? (
                            <CircularProgress size={16} color="inherit" />
                          ) : (
                            <DeleteOutlineRoundedIcon />
                          )
                        }
                        disabled={deletingId === interview._id}
                        onClick={() => onDelete(interview._id)}
                        sx={{
                          py: 1.1,
                          borderRadius: 2,
                          fontWeight: 600,
                          textTransform: "none",
                        }}
                      >
                        {deletingId === interview._id
                          ? "Deleting..."
                          : "Delete"}
                      </Button>
                    </Stack>
                  </Stack>
                </Paper>
              );
            })}
          </Stack>
        )}

        {/* FOOTER NOTE */}
        {!loading && interviews.length > 0 && (
          <Paper className="liquid-glass liquid-glass-panel"
            elevation={0}
            sx={{
              mt: 3,
              p: 2.5,
              borderRadius: 3,
              border: "1px solid rgba(120,98,199,0.16)",
              bgcolor: "transparent",
            }}
          >
            <Stack direction="row" spacing={1.5} sx={{
              alignItems: "center"
            }}>
              <AutoAwesomeRoundedIcon color="primary" />

              <Typography variant="body2" sx={{
                color: "text.secondary"
              }}>
                Keep practising and reviewing your previous sessions to
                strengthen your technical interview preparation.
              </Typography>
            </Stack>
          </Paper>
        )}
      </Container>
    </Box>
  );
}
