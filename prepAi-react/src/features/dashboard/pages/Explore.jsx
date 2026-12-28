
import { Link } from "react-router-dom";
import ModuleHeader from "../../../components/ui/ModuleHeader";
import { modules as appModules } from "../../../components/layout/navConfig";
import MemoryRoundedIcon from "@mui/icons-material/MemoryRounded";
import Diversity3RoundedIcon from "@mui/icons-material/Diversity3Rounded";

import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import CodeRoundedIcon from "@mui/icons-material/CodeRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import PsychologyRoundedIcon from "@mui/icons-material/PsychologyRounded";

import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Grid,
  Stack,
  Typography,
} from "@mui/material";
import { colors } from "../../../theme/tokens";

const modules = [
  {
    title: "Aptitude Practice",
    category: "REASONING & NUMERACY",
    description:
      "Improve your speed and accuracy with focused practice in quantitative aptitude and logical reasoning.",
    path: "/aptitude",
    icon: PsychologyRoundedIcon,
    color: colors.textSecondary,
    tint: "rgba(120,98,199,0.14)",
    action: "Start practising",
    number: "01",
  },
  {
    title: "Coding Practice",
    category: "PROGRAMMING & DSA",
    description:
      "Strengthen your problem-solving skills with programming challenges and solution reviews.",
    path: "/coding",
    icon: CodeRoundedIcon,
    color: colors.textSecondary,
    tint: "rgba(120,98,199,0.14)",
    action: "Explore coding",
    number: "02",
  },
  {
    title: "Technical Interview",
    category: "TECHNICAL ROUNDS",
    description:
      "Prepare for technical interviews with subject-based questions and structured AI feedback.",
    path: "/interview/technical",
    icon: MemoryRoundedIcon,
    color: colors.textSecondary,
    tint: "rgba(120,98,199,0.12)",
    action: "Prepare now",
    number: "03",
  },
  {
    title: "HR Interview",
    category: "BEHAVIOURAL ROUNDS",
    description:
      "Build confidence in HR rounds by practising common interview questions and improving your answers.",
    path: "/interview/hr",
    icon: Diversity3RoundedIcon,
    color: "#714623",
    tint: "rgba(198,124,73,0.14)",
    action: "Practise answers",
    number: "04",
  },
];

export default function Explore() {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "transparent",
        py: { xs: 3, md: 5 },
      }}
    >
      <Container maxWidth="xl">
        {/* Module header */}
        <ModuleHeader
          module={appModules.explore}
          eyebrow="Discover"
          title="Explore PrepAI"
          facts={["4 practice modules", "AI-generated sessions", "Progress tracked on your dashboard"]}
          actions={
            <Button
              component={Link}
              to="/dashboard"
              className="liquid-glass-button"
              endIcon={<ArrowForwardRoundedIcon />}
              sx={{ px: 2.25 }}
            >
              Go to dashboard
            </Button>
          }
        />

        {/* Module heading */}
        <Box sx={{ mb: 3.5 }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", sm: "flex-end" }
            }}>
            <Box>
              <Typography
                sx={{
                  color: "text.secondary",
                  fontWeight: 500,
                  fontSize: "0.75rem",
                  letterSpacing: 1.5,
                  mb: 1,
                }}
              >
                LEARNING MODULES
              </Typography>

              <Typography
                component="h2"
                sx={{
                  fontSize: { xs: "1.7rem", md: "2.1rem" },
                  fontWeight: 500,
                  color: colors.text,
                  letterSpacing: "-0.7px",
                }}
              >
                Choose your practice area
              </Typography>

              <Typography sx={{ color: colors.textSecondary, mt: 1 }}>
                Select a module and take the next step in your preparation.
              </Typography>
            </Box>

            <Chip
              label="4 learning modules"
              variant="outlined"
              sx={{
                borderColor: "rgba(120,98,199,0.16)",
                color: colors.textSecondary,
                fontWeight: 600,
                bgcolor: "var(--lg-fill)",
              }}
            />
          </Stack>
        </Box>

        {/* Module cards */}
        <Grid container spacing={2.5}>
          {modules.map((module) => {
            const Icon = module.icon;

            return (
              <Grid key={module.number} size={{ xs: 12, sm: 6, lg: 3 }}>
                <Card className="liquid-glass liquid-glass-card liquid-glass-hover"
                  component={Link}
                  to={module.path}
                  elevation={0}
                  sx={{
                    display: "flex",
                    height: "100%",
                    minHeight: 330,
                    textDecoration: "none",
                    color: "inherit",
                    bgcolor: "transparent",
                    border: "1px solid rgba(120,98,199,0.16)",
                    borderRadius: 4,
                    overflow: "hidden",
                    transition: "all 0.25s ease",
                    "&:hover": {
                      transform: "translateY(-6px)",
                      borderColor: module.color,
                      boxShadow: "0 18px 40px rgba(44,30,120,0.117)",
                      "& .module-arrow": {
                        transform: "translateX(5px)",
                      },
                    },
                    "&:focus-visible": {
                      outline: `3px solid ${module.color}`,
                      outlineOffset: 3,
                    },
                  }}
                >
                  <CardContent
                    sx={{
                      width: "100%",
                      p: 3,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-start",
                      "&:last-child": { pb: 3 },
                    }}
                  >
                    <Stack
                      direction="row"
                      sx={{
                        alignItems: "center",
                        justifyContent: "space-between",
                        width: "100%",
                        mb: 3
                      }}>
                      <Box
                        sx={{
                          width: 58,
                          height: 58,
                          display: "grid",
                          placeItems: "center",
                          borderRadius: 3,
                          bgcolor: module.tint,
                          color: module.color,
                        }}
                      >
                        <Icon sx={{ fontSize: 30 }} />
                      </Box>

                      <Typography
                        sx={{
                          fontSize: "0.85rem",
                          fontWeight: 500,
                          color: colors.textSecondary,
                        }}
                      >
                        {module.number}
                      </Typography>
                    </Stack>

                    <Typography
                      sx={{
                        fontSize: "0.68rem",
                        fontWeight: 500,
                        letterSpacing: 1,
                        color: module.color,
                      }}
                    >
                      {module.category}
                    </Typography>

                    <Typography
                      component="h3"
                      sx={{
                        mt: 1,
                        fontSize: "1.25rem",
                        fontWeight: 500,
                        color: colors.text,
                      }}
                    >
                      {module.title}
                    </Typography>

                    <Typography
                      sx={{
                        mt: 1.5,
                        mb: 3,
                        color: colors.textSecondary,
                        fontSize: "0.91rem",
                        lineHeight: 1.8,
                        flexGrow: 1,
                      }}
                    >
                      {module.description}
                    </Typography>

                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{
                        alignItems: "center",
                        color: module.color,
                        fontWeight: 600,
                        fontSize: "0.9rem"
                      }}>
                      {module.action}
                      <ArrowForwardRoundedIcon
                        className="module-arrow"
                        sx={{
                          fontSize: 19,
                          transition: "transform 0.2s ease",
                        }}
                      />
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>

        {/* Bottom section - only Dashboard link */}
        <Box className="liquid-glass liquid-glass-panel"
          sx={{
            mt: { xs: 5, md: 7 },
            p: { xs: 3, md: 4 },
            border: "1px solid rgba(120,98,199,0.16)",
            borderRadius: 4,
            bgcolor: "transparent",
          }}
        >
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={2.5}
            sx={{
              alignItems: { xs: "flex-start", md: "center" }
            }}
          >
            <Box
              sx={{
                width: 52,
                height: 52,
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
                borderRadius: 3,
                bgcolor: "rgba(120,98,199,0.14)",
                color: colors.textSecondary,
              }}
            >
              <TrendingUpRoundedIcon sx={{ fontSize: 28 }} />
            </Box>

            <Box sx={{ flexGrow: 1 }}>
              <Typography
                sx={{
                  fontWeight: 500,
                  color: colors.text,
                  fontSize: "1.08rem",
                }}
              >
                Ready to track your preparation?
              </Typography>

              <Typography
                sx={{ mt: 0.5, color: colors.textSecondary, lineHeight: 1.7 }}
              >
                Visit your dashboard to review your activity and continue
                working towards your placement goals.
              </Typography>
            </Box>

            <Button
              component={Link}
              to="/dashboard"
              variant="contained"
              endIcon={<ArrowForwardRoundedIcon />}
              sx={{
                px: 2.5,
                py: 1.2,
                borderRadius: 2.5,
                fontWeight: 600,
                whiteSpace: "nowrap",
                boxShadow: "none",
              }}
            >
              View dashboard
            </Button>
          </Stack>
        </Box>
      </Container>
    </Box>
  );
}
