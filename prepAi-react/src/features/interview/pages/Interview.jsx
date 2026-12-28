
import {
  Box,
  Button,
  Chip,
  Container,
  Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import MemoryRoundedIcon from "@mui/icons-material/MemoryRounded";
import Diversity3RoundedIcon from "@mui/icons-material/Diversity3Rounded";
import ModuleHeader from "../../../components/ui/ModuleHeader";
import { modules } from "../../../components/layout/navConfig";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";

import { useNavigate } from "react-router-dom";
import { colors } from "../../../theme/tokens";

const interviewOptions = [
  {
    title: "Technical Interview",
    description:
      "Practise technical interview questions, prepare clear answers, and improve your subject knowledge with AI-powered feedback.",
    icon: <MemoryRoundedIcon sx={{ fontSize: 34 }} />,
    link: "/interview/technical",
    buttonText: "Start Technical Practice",
    label: "PRACTICE",
    color: colors.textSecondary,
    background: "rgba(120,98,199,0.14)",
  },
  {
    title: "HR Interview",
    description:
      "Practise behavioural, situational and career questions, see sample answers in practice mode, and get feedback on every answer.",
    icon: <Diversity3RoundedIcon sx={{ fontSize: 34 }} />,
    link: "/interview/hr",
    buttonText: "Start HR Practice",
    label: "PRACTICE",
    color: colors.textSecondary,
    background: "rgba(120,98,199,0.12)",
  },
  {
    title: "Interview History",
    description:
      "Review your previous interview sessions, revisit submitted answers, and track your preparation progress.",
    icon: <HistoryRoundedIcon sx={{ fontSize: 34 }} />,
    link: "/interview/history",
    buttonText: "View Interview History",
    label: "YOUR PROGRESS",
    color: colors.textSecondary,
    background: "rgba(120,98,199,0.14)",
  },
];

export default function Interview() {
  const navigate = useNavigate();

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "transparent", pb: 7 }}>
      <Container maxWidth="xl" sx={{ py: { xs: 2.5, md: 4 } }}>
        {/* MODULE HEADER */}
        <ModuleHeader
          module={modules.interviews}
          eyebrow="Learning module"
          title="Interview Practice"
          facts={["Technical and HR rounds", "Practice or timed mock", "AI feedback on every answer"]}
          actions={
            <>
              <Button
                className="liquid-glass-button-secondary"
                startIcon={<HistoryRoundedIcon />}
                onClick={() => navigate("/interview/history")}
                sx={{ px: 2.25 }}
              >
                Interview history
              </Button>
              <Button
                className="liquid-glass-button-secondary"
                endIcon={<ArrowForwardRoundedIcon />}
                onClick={() => navigate("/explore")}
                sx={{ px: 2.25 }}
              >
                Explore modules
              </Button>
            </>
          }
        />

        {/* INTERVIEW OPTIONS */}
        <Box component="section" aria-labelledby="interview-options">
          <Stack spacing={0.7} sx={{ mb: 3 }}>
            <Typography
              variant="overline"
              color="textSecondary"
              sx={{
                fontWeight: 500,
                letterSpacing: 1.5
              }}>
              INTERVIEW PREPARATION
            </Typography>

            <Typography
              id="interview-options"
              variant="h5"
              component="h2"
              sx={{
                fontWeight: 500
              }}
            >
              Choose Your Next Step
            </Typography>

            <Typography sx={{
              color: "text.secondary"
            }}>
              Start a technical practice session or review your previous
              interview performance.
            </Typography>
          </Stack>

          <Grid container spacing={3}>
            {interviewOptions.map((option) => (
              <Grid
                key={option.title}
                size={{ xs: 12, md: 4 }}
              >
                <Paper className="liquid-glass liquid-glass-card liquid-glass-hover"
                  elevation={0}
                  sx={{
                    p: { xs: 2.5, md: 3.5 },
                    height: "100%",
                    minHeight: 290,
                    display: "flex",
                    flexDirection: "column",
                    borderRadius: 3.5,
                    border: "1px solid rgba(120,98,199,0.16)",
                    transition: "all .2s ease",
                    "&:hover": {
                      transform: "translateY(-4px)",
                      boxShadow: "0 14px 35px rgba(44,30,120,0.108)",
                      borderColor: "rgba(120,98,199,0.38)",
                    },
                  }}
                >
                  <Stack
                    direction="row"
                    sx={{
                      justifyContent: "space-between",
                      alignItems: "center"
                    }}>
                    <Box
                      sx={{
                        width: 58,
                        height: 58,
                        display: "grid",
                        placeItems: "center",
                        borderRadius: 3,
                        bgcolor: option.background,
                        color: option.color,
                      }}
                    >
                      {option.icon}
                    </Box>

                    <Chip
                      label={option.label}
                      size="small"
                      sx={{
                        bgcolor: option.background,
                        color: option.color,
                        fontWeight: 600,
                      }}
                    />
                  </Stack>

                  <Typography
                    variant="h5"
                    sx={{
                      fontWeight: 500,
                      mt: 3
                    }}>
                    {option.title}
                  </Typography>

                  <Typography
                    sx={{
                      color: "text.secondary",
                      mt: 1.2,
                      lineHeight: 1.8,
                      flexGrow: 1
                    }}>
                    {option.description}
                  </Typography>

                  <Button
                    variant="contained"
                    endIcon={<ArrowForwardRoundedIcon />}
                    onClick={() => navigate(option.link)}
                    sx={{
                      mt: 3,
                      alignSelf: "flex-start",
                      px: 2.5,
                      py: 1.2,
                      borderRadius: 2,
                      bgcolor: option.color,
                      fontWeight: 600,
                      textTransform: "none",
                      "&:hover": {
                        bgcolor: option.color,
                        filter: "brightness(.9)",
                      },
                    }}
                  >
                    {option.buttonText}
                  </Button>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* INFORMATION SECTION */}
        <Paper className="liquid-glass liquid-glass-panel"
          elevation={0}
          sx={{
            mt: 4,
            p: { xs: 2.5, md: 3 },
            borderRadius: 3,
            border: "1px solid rgba(120,98,199,0.16)",
            bgcolor: "transparent",
          }}
        >
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{
              alignItems: { xs: "flex-start", sm: "center" }
            }}
          >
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
              <Typography sx={{
                fontWeight: 500
              }}>
                Improve with Every Practice Session
              </Typography>
              <Typography variant="body2" sx={{
                color: "text.secondary"
              }}>
                Practise regularly, review your answers, and work on improving
                your technical interview skills.
              </Typography>
            </Box>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}
