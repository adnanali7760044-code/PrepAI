
import { colors } from "../../../theme/tokens";
import { Link } from "react-router-dom";

import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Grid,
  Stack,
  Typography,
} from "@mui/material";

import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import AutoStoriesRoundedIcon from "@mui/icons-material/AutoStoriesRounded";
import CodeRoundedIcon from "@mui/icons-material/CodeRounded";
import RecordVoiceOverRoundedIcon from "@mui/icons-material/RecordVoiceOverRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import PsychologyRoundedIcon from "@mui/icons-material/PsychologyRounded";
import TrackChangesRoundedIcon from "@mui/icons-material/TrackChangesRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";

const features = [
  {
    icon: AutoStoriesRoundedIcon,
    title: "Aptitude Practice",
    description:
      "Practise quantitative aptitude and logical reasoning to improve your accuracy and problem-solving skills.",
    color: colors.textSecondary,
    bg: "rgba(120,98,199,0.14)",
  },
  {
    icon: CodeRoundedIcon,
    title: "Coding Practice",
    description:
      "Strengthen your programming knowledge and develop the logical thinking needed for technical assessments.",
    color: colors.textSecondary,
    bg: "rgba(120,98,199,0.14)",
  },
  {
    icon: RecordVoiceOverRoundedIcon,
    title: "Technical Interviews",
    description:
      "Prepare for technical interview rounds with structured questions and AI-assisted feedback.",
    color: colors.textSecondary,
    bg: "rgba(120,98,199,0.12)",
  },
  {
    icon: GroupsRoundedIcon,
    title: "HR Interviews",
    description:
      "Practise behavioural questions and improve the way you communicate your thoughts and experiences.",
    color: "#714623",
    bg: "rgba(198,124,73,0.14)",
  },
];

const steps = [
  {
    number: "01",
    title: "Choose your module",
    description:
      "Select aptitude, coding, technical interviews, or HR interview preparation.",
  },
  {
    number: "02",
    title: "Start practising",
    description:
      "Work through questions and practice activities at your own pace.",
  },
  {
    number: "03",
    title: "Review and improve",
    description:
      "Use your practice results and available feedback to identify areas for improvement.",
  },
];

export default function About() {
  return (
    <Box sx={{ bgcolor: "transparent", minHeight: "100vh", pb: 8 }}>
      {/* Hero Section */}
      <Box className="liquid-glass liquid-glass-panel liquid-glow"
        sx={{
          position: "relative",
          overflow: "hidden",
          color: colors.text,
          mx: { xs: 2, sm: 3 },
          borderRadius: "28px",
          py: { xs: 6, md: 9 },
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={5} sx={{
            alignItems: "center"
          }}>
            <Grid size={{ xs: 12, md: 8 }}>
              <Stack spacing={3} sx={{ position: "relative", zIndex: 1 }}>
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{
                    alignItems: "center",
                    width: "fit-content",
                    px: 2,
                    py: 1,
                    borderRadius: 10,
                    bgcolor: "rgba(120,98,199,0.10)",
                    border: "1px solid rgba(120,98,199,0.16)"
                  }}>
                  <AutoAwesomeRoundedIcon
                    sx={{ color: colors.textSecondary, fontSize: 19 }}
                  />
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 600,
                      letterSpacing: 1,
                      color: colors.text,
                    }}
                  >
                    ABOUT PREPAI
                  </Typography>
                </Stack>

                <Typography
                  component="h1"
                  sx={{
                    fontSize: { xs: "2.5rem", sm: "3.4rem", md: "4rem" },
                    fontWeight: 500,
                    lineHeight: 1.12,
                    letterSpacing: "-1.8px",
                    maxWidth: 720,
                  }}
                >
                  Prepare smarter.
                  <Box component="span" sx={{ color: colors.textSecondary }}>
                    {" "}Perform better.
                  </Box>
                </Typography>

                <Typography
                  sx={{
                    maxWidth: 650,
                    color: "rgba(33,23,71,0.88)",
                    fontSize: { xs: "1rem", md: "1.12rem" },
                    lineHeight: 1.9,
                  }}
                >
                  PrepAI is a placement preparation platform designed to help
                  students develop essential skills through structured
                  practice, coding challenges, and interview preparation.
                </Typography>

                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={2}
                  sx={{ pt: 1 }}
                >
                  <Button
                    component={Link}
                    to="/"
                    variant="contained"
                    endIcon={<ArrowForwardRoundedIcon />}
                    sx={{
                      px: 3,
                      py: 1.4,
                      borderRadius: 2.5,
                      bgcolor: "var(--lg-fill)",
                      color: colors.textSecondary,
                      fontWeight: 600,
                      boxShadow: "none",
                      "&:hover": {
                        bgcolor: "rgba(120,98,199,0.18)",
                        boxShadow: "none",
                      },
                    }}
                  >
                    Explore PrepAI
                  </Button>
                </Stack>
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Box
                sx={{
                  position: "relative",
                  p: { xs: 3, md: 3.5 },
                  maxWidth: 360,
                  mx: "auto",
                  borderRadius: 5,
                  bgcolor: "rgba(120,98,199,0.10)",
                  border: "1px solid rgba(120,98,199,0.18)",
                  backdropFilter: "blur(14px)",
                }}
              >
                <Box
                  sx={{
                    width: 58,
                    height: 58,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: 3,
                    bgcolor: "rgba(120,98,199,0.15)",
                    mb: 3,
                  }}
                >
                  <PsychologyRoundedIcon sx={{ fontSize: 34 }} />
                </Box>

                <Typography variant="h5" sx={{
                  fontWeight: 500
                }}>
                  Your placement journey
                </Typography>

                <Typography
                  sx={{
                    mt: 1,
                    mb: 3,
                    color: "rgba(33,23,71,0.88)",
                    lineHeight: 1.7,
                  }}
                >
                  Build skills one step at a time with focused preparation.
                </Typography>

                {[
                  "Develop problem-solving skills",
                  "Improve coding knowledge",
                  "Prepare for interviews",
                ].map((item) => (
                  <Stack
                    key={item}
                    direction="row"
                    spacing={1.5}
                    sx={{
                      alignItems: "center",
                      mb: 2
                    }}>
                    <CheckCircleRoundedIcon
                      sx={{ color: colors.textSecondary, fontSize: 21 }}
                    />
                    <Typography sx={{ color: colors.text }} variant="body2">
                      {item}
                    </Typography>
                  </Stack>
                ))}
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* About Description */}
      <Container maxWidth="lg" sx={{ py: { xs: 7, md: 10 } }}>
        <Grid container spacing={5} sx={{
          alignItems: "center"
        }}>
          <Grid size={{ xs: 12, md: 5 }}>
            <Typography
              sx={{
                color: colors.textSecondary,
                fontWeight: 500,
                fontSize: "0.75rem",
                letterSpacing: 1.5,
                mb: 1.5,
              }}
            >
              WHO WE ARE
            </Typography>

            <Typography
              component="h2"
              sx={{
                fontSize: { xs: "2rem", md: "2.7rem" },
                fontWeight: 500,
                color: colors.text,
                lineHeight: 1.2,
                letterSpacing: "-1px",
              }}
            >
              Making placement preparation more structured.
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, md: 7 }}>
            <Typography
              sx={{
                color: colors.textSecondary,
                fontSize: "1rem",
                lineHeight: 2,
              }}
            >
              Preparing for placements involves more than just academic
              knowledge. Students also need problem-solving ability,
              programming skills, communication, and interview confidence.
              PrepAI brings these preparation areas together in one platform.
            </Typography>

            <Typography
              sx={{
                mt: 2,
                color: colors.textSecondary,
                fontSize: "1rem",
                lineHeight: 2,
              }}
            >
              Our aim is to provide a convenient learning environment where
              students can practise different skills, review their progress,
              and work towards becoming placement-ready.
            </Typography>
          </Grid>
        </Grid>
      </Container>

      {/* Features Section */}
      <Box sx={{ bgcolor: "var(--lg-fill)", py: { xs: 7, md: 9 } }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: "center", mb: 5 }}>
            <Typography
              sx={{
                color: colors.textSecondary,
                fontWeight: 500,
                fontSize: "0.75rem",
                letterSpacing: 1.5,
                mb: 1.5,
              }}
            >
              WHAT PREPAI OFFERS
            </Typography>

            <Typography
              component="h2"
              sx={{
                fontSize: { xs: "2rem", md: "2.6rem" },
                fontWeight: 500,
                color: colors.text,
                letterSpacing: "-1px",
              }}
            >
              Everything you need to practise
            </Typography>

            <Typography
              sx={{
                color: colors.textSecondary,
                mt: 1.5,
                maxWidth: 600,
                mx: "auto",
                lineHeight: 1.8,
              }}
            >
              Focus on the important skills required across different
              placement selection rounds.
            </Typography>
          </Box>

          <Grid container spacing={3}>
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <Grid
                  key={feature.title}
                  size={{ xs: 12, sm: 6, md: 3 }}
                >
                  <Card className="liquid-glass liquid-glass-card liquid-glass-hover"
                    elevation={0}
                    sx={{
                      height: "100%",
                      border: "1px solid rgba(120,98,199,0.16)",
                      borderRadius: 4,
                      transition: "all 0.25s ease",
                      "&:hover": {
                        transform: "translateY(-6px)",
                        boxShadow: "0 16px 35px rgba(44,30,120,0.108)",
                        borderColor: feature.color,
                      },
                    }}
                  >
                    <CardContent sx={{ p: 3, "&:last-child": { pb: 3 } }}>
                      <Box
                        sx={{
                          width: 56,
                          height: 56,
                          display: "grid",
                          placeItems: "center",
                          borderRadius: 3,
                          bgcolor: feature.bg,
                          color: feature.color,
                          mb: 3,
                        }}
                      >
                        <Icon sx={{ fontSize: 29 }} />
                      </Box>

                      <Typography
                        variant="h6"
                        sx={{
                          color: colors.text,
                          fontWeight: 500,
                          fontSize: "1.08rem",
                        }}
                      >
                        {feature.title}
                      </Typography>

                      <Typography
                        sx={{
                          mt: 1.5,
                          color: colors.textSecondary,
                          fontSize: "0.9rem",
                          lineHeight: 1.8,
                        }}
                      >
                        {feature.description}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Container>
      </Box>

      {/* How It Works */}
      <Container maxWidth="lg" sx={{ py: { xs: 7, md: 10 } }}>
        <Box sx={{ textAlign: "center", mb: 6 }}>
          <Typography
            sx={{
              color: colors.textSecondary,
              fontWeight: 500,
              fontSize: "0.75rem",
              letterSpacing: 1.5,
              mb: 1.5,
            }}
          >
            HOW IT WORKS
          </Typography>

          <Typography
            component="h2"
            sx={{
              fontSize: { xs: "2rem", md: "2.6rem" },
              fontWeight: 500,
              color: colors.text,
              letterSpacing: "-1px",
            }}
          >
            A simple path to better preparation
          </Typography>
        </Box>

        <Grid container spacing={3}>
          {steps.map((step) => (
            <Grid key={step.number} size={{ xs: 12, md: 4 }}>
              <Box className="liquid-glass liquid-glass-panel"
                sx={{
                  height: "100%",
                  p: 3.5,
                  bgcolor: "transparent",
                  border: "1px solid rgba(120,98,199,0.16)",
                  borderRadius: 4,
                }}
              >
                <Typography
                  sx={{
                    color: colors.textSecondary,
                    fontSize: "2.6rem",
                    fontWeight: 500,
                    letterSpacing: "-1px",
                  }}
                >
                  {step.number}
                </Typography>

                <Typography
                  variant="h6"
                  sx={{
                    mt: 2,
                    color: colors.text,
                    fontWeight: 500,
                  }}
                >
                  {step.title}
                </Typography>

                <Typography
                  sx={{
                    mt: 1.5,
                    color: colors.textSecondary,
                    lineHeight: 1.8,
                    fontSize: "0.93rem",
                  }}
                >
                  {step.description}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Final CTA */}
      <Container maxWidth="lg">
        <Box className="liquid-glass liquid-glass-panel liquid-glow"
          sx={{
            position: "relative",
            overflow: "hidden",
            p: { xs: 4, md: 6 },
            borderRadius: 5,
            textAlign: "center",
            color: colors.text,
          }}
        >
          <TrackChangesRoundedIcon
            sx={{ fontSize: 42, color: colors.textSecondary, mb: 2 }}
          />

          <Typography
            component="h2"
            sx={{
              fontSize: { xs: "1.8rem", md: "2.5rem" },
              fontWeight: 500,
              letterSpacing: "-0.8px",
            }}
          >
            Your preparation starts here.
          </Typography>

          <Typography
            sx={{
              mt: 1.5,
              mb: 3,
              color: "rgba(33,23,71,0.88)",
              lineHeight: 1.8,
              maxWidth: 580,
              mx: "auto",
            }}
          >
            Take the next step towards your placement goals. Explore the
            learning modules and start practising.
          </Typography>

          <Button
            component={Link}
            to="/"
            variant="contained"
            endIcon={<ArrowForwardRoundedIcon />}
            sx={{
              px: 3,
              py: 1.4,
              borderRadius: 2.5,
              bgcolor: "var(--lg-fill)",
              color: colors.textSecondary,
              fontWeight: 600,
              boxShadow: "none",
              "&:hover": {
                bgcolor: "rgba(120,98,199,0.18)",
                boxShadow: "none",
              },
            }}
          >
            Get started
          </Button>
        </Box>
      </Container>
    </Box>
  );
}
