import { Link } from "react-router-dom";
import { Box, Button, Stack, Typography } from "@mui/material";
import {
  ArrowForwardRounded,
  AutoAwesomeRounded,
  CheckRounded,
  CodeRounded,
  InsightsRounded,
  MemoryRounded,
  PsychologyRounded,
  WorkspacePremiumRounded,
} from "@mui/icons-material";

import { useAuth } from "../../auth/context/authContext";
import { colors, fonts } from "../../../theme/tokens";
import { colors as ink } from "../../../theme/editorTokens";
import useReveal from "../../../hooks/useReveal";


const highlights = ["Skill development", "AI-assisted learning", "Placement focused"];

const projectGuide = "Prof. Farzana K";

const teamMembers = [
  { initials: "MA", name: "Mohd Shoeib Ali", usn: "3GN24CS086" },
  { initials: "MS", name: "Mohammed Abdul Sabeel", usn: "3GN24CS067" },
  { initials: "MF", name: "Mohammed Faisal", usn: "3GN24CS073" },
  { initials: "MB", name: "Mirza Ayaan Baig", usn: "3GN24CS065" },
];

/* ---------- Project guide and team, shown below the college name ---------- */

function ProjectTeam() {
  return (
    <Box component="section" aria-label="Project guide and team" sx={{ textAlign: "center" }}>
      <Typography sx={{ fontSize: { xs: "0.95rem", sm: "1.1rem" }, color: colors.text }}>
        Guided by <Box component="strong" sx={{ fontWeight: 700 }}>{projectGuide}</Box>
      </Typography>
      <Typography component="h3" className="liquid-chrome-text" sx={{ mt: 1.5, fontSize: { xs: "1.25rem", sm: "1.5rem" }, fontWeight: 500 }}>
        Project Team
      </Typography>

      <Box
        sx={{
          mt: 1.5,
          display: "grid",
          gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "repeat(2, minmax(0, 1fr))", lg: "repeat(4, minmax(0, 1fr))" },
          gap: 1.5,
        }}
      >
        {teamMembers.map((member) => (
          <Stack
            key={member.usn}
            direction="row"
            spacing={1}
            className="liquid-glass liquid-glass-light"
            sx={{ alignItems: "center", p: 1, borderRadius: "999px", textAlign: "left", minWidth: 0 }}
          >
            <Box
              sx={{
                width: 40,
                height: 40,
                flexShrink: 0,
                borderRadius: "50%",
                display: "grid",
                placeItems: "center",
                bgcolor: colors.accent,
                color: "#FFFFFF",
                fontSize: "0.85rem",
                fontWeight: 700,
              }}
            >
              {member.initials}
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontSize: "0.82rem", fontWeight: 600, lineHeight: 1.3, color: colors.text }}>
                {member.name}
              </Typography>
              <Typography sx={{ fontSize: "0.76rem", color: colors.textSecondary }}>
                USN: {member.usn}
              </Typography>
            </Box>
          </Stack>
        ))}
      </Box>
    </Box>
  );
}

/* ---------- Small illustrations: each feature card gets its own ---------- */

function ScoreRing({ value = 80 }) {
  return (
    <Box
      sx={{
        width: 92,
        height: 92,
        borderRadius: "50%",
        display: "grid",
        placeItems: "center",
        background: `conic-gradient(from -90deg, #7862C7 0%, #B79AD6 ${value}%, rgba(120,98,199,0.07) ${value}% 100%)`,
        boxShadow: "0 0 30px -10px rgba(120,98,199,0.35)",
      }}
    >
      <Box sx={{ width: 74, height: 74, borderRadius: "50%", bgcolor: "#FFFFFF", display: "grid", placeItems: "center" }}>
        <Typography sx={{ fontSize: "1.15rem", fontWeight: 500 }}>{value}%</Typography>
      </Box>
    </Box>
  );
}

function CodeWindow() {
  const lines = [
    ["function ", "twoSum", "(nums, target) {"],
    ["  const seen = ", "new Map", "();"],
    ["  for (let i = 0; i < nums.length; i++) {"],
    ["    if (seen.has(target - nums[i]))"],
    ["      return [seen.get(target - nums[i]), i];"],
    ["    seen.set(nums[i], i);"],
    ["  }"],
    ["}"],
  ];
  return (
    <Box
      className="editor-dark"
      sx={{
        borderRadius: "14px",
        border: `1px solid ${ink.border}`,
        bgcolor: "#0B0C0E",
        overflow: "hidden",
      }}
    >
      <Stack direction="row" spacing={0.75} sx={{ px: 1.5, py: 1, borderBottom: `1px solid ${ink.borderSoft}` }}>
        {[0, 1, 2].map((dot) => (
          <Box key={dot} sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "rgba(255,255,255,0.18)" }} />
        ))}
      </Stack>
      <Box component="pre" sx={{ m: 0, p: 1.5, fontFamily: fonts.mono, fontSize: "0.7rem", lineHeight: 1.7, color: ink.textSecondary, overflow: "hidden" }}>
        {lines.map((parts, index) => (
          <Box key={index} component="span" sx={{ display: "block", whiteSpace: "pre" }}>
            <Box component="span" sx={{ color: ink.textMuted, mr: 1.5 }}>{String(index + 1).padStart(2, " ")}</Box>
            {parts.map((part, j) => (
              <Box key={j} component="span" sx={{ color: j === 1 ? ink.chrome : j === 0 && parts.length > 1 ? ink.accentCool : "inherit" }}>
                {part}
              </Box>
            ))}
          </Box>
        ))}
      </Box>
    </Box>
  );
}

function ChatBubbles() {
  return (
    <Stack spacing={1}>
      <Box sx={{ alignSelf: "flex-start", maxWidth: "88%", px: 1.5, py: 1, borderRadius: "14px 14px 14px 4px", bgcolor: "rgba(120,98,199,0.07)", border: `1px solid ${colors.borderSoft}`, fontSize: "0.76rem", color: colors.textSecondary }}>
        Explain the difference between a process and a thread.
      </Box>
      <Box sx={{ alignSelf: "flex-end", maxWidth: "88%", px: 1.5, py: 1, borderRadius: "14px 14px 4px 14px", background: "linear-gradient(135deg, rgba(120,98,199,0.16), rgba(120,98,199,0.06))", border: `1px solid ${colors.border}`, fontSize: "0.76rem", color: colors.text }}>
        A process has its own memory; threads share it...
      </Box>
      <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", pl: 0.5 }}>
        <AutoAwesomeRounded sx={{ fontSize: 14, color: colors.accentCool }} />
        <Typography sx={{ fontSize: "0.72rem", color: colors.textSecondary }}>AI feedback: 8 / 10</Typography>
      </Stack>
    </Stack>
  );
}

function MiniBars() {
  const values = [30, 52, 40, 72, 58, 90];
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: "flex-end", height: 86 }}>
      {values.map((value, index) => (
        <Box
          key={index}
          sx={{
            flex: 1,
            height: `${value}%`,
            borderRadius: "8px 8px 4px 4px",
            background:
              index === values.length - 1
                ? "linear-gradient(180deg, #9488D6 0%, #7862C7 100%)"
                : "linear-gradient(180deg, rgba(120,98,199,0.22) 0%, rgba(120,98,199,0.05) 100%)",
            boxShadow: index === values.length - 1 ? "0 0 20px -4px rgba(33,23,71,0.45)" : "none",
          }}
        />
      ))}
    </Stack>
  );
}

function AiBadge() {
  return (
    <Box
      className="liquid-chrome"
      sx={{ width: 64, height: 64, borderRadius: "50%", display: "grid", placeItems: "center" }}
    >
      <AutoAwesomeRounded sx={{ fontSize: 28, color: "#FFFFFF" }} />
    </Box>
  );
}

function Checklist() {
  const steps = ["Aptitude ready", "Coding confident", "Interview prepared", "Placement ready"];
  return (
    <Stack direction={{ xs: "column", sm: "row" }} useFlexGap sx={{ flexWrap: "wrap", gap: { xs: 1, sm: 1.5 } }}>
      {steps.map((step, index) => (
        <Stack
          key={step}
          direction="row"
          spacing={1}
          className="liquid-glass liquid-glass-light"
          sx={{ alignItems: "center", px: 1.5, py: 1, borderRadius: "999px" }}
        >
          <Box
            sx={{
              width: 20,
              height: 20,
              borderRadius: "50%",
              display: "grid",
              placeItems: "center",
              bgcolor: index < 3 ? colors.accent : "transparent",
              border: index < 3 ? "none" : `1px solid ${colors.borderStrong}`,
            }}
          >
            {index < 3 && <CheckRounded sx={{ fontSize: 14, color: "#FFFFFF" }} />}
          </Box>
          <Typography sx={{ fontSize: "0.8rem", color: index < 3 ? colors.text : colors.textSecondary }}>{step}</Typography>
        </Stack>
      ))}
    </Stack>
  );
}

const features = [
  {
    key: "aptitude",
    icon: PsychologyRounded,
    title: "Aptitude Preparation",
    description: "AI-generated quizzes on quantitative aptitude and logical reasoning, with instant scoring and explanations.",
    path: "/aptitude",
    span: 2,
    art: <ScoreRing value={80} />,
    layout: "row",
  },
  {
    key: "coding",
    icon: CodeRounded,
    title: "Coding Practice",
    description: "Solve coding problems by topic and difficulty, then compare with a reference solution.",
    path: "/coding",
    span: 1,
    art: <CodeWindow />,
  },
  {
    key: "technical",
    icon: MemoryRounded,
    title: "Technical Interviews",
    description: "Subject-based mock interviews with AI evaluation of every answer.",
    path: "/interview/technical",
    span: 1,
    art: <ChatBubbles />,
  },
  {
    key: "ai",
    icon: AutoAwesomeRounded,
    title: "AI-Assisted Learning",
    description: "A personalised study plan that tells you what to focus on next.",
    path: "/dashboard",
    span: 1,
    art: <AiBadge />,
  },
  {
    key: "progress",
    icon: InsightsRounded,
    title: "Progress Tracking",
    description: "Every session is saved, so you can see your scores and activity improve over time.",
    path: "/dashboard",
    span: 1,
    art: <MiniBars />,
  },
  {
    key: "placement",
    icon: WorkspacePremiumRounded,
    title: "Placement Preparation",
    description: "Aptitude, coding, technical and HR rounds in one place, so nothing is left to chance on placement day.",
    path: "/interview/hr",
    span: 3,
    art: <Checklist />,
    layout: "row",
  },
];

function FeatureCard({ feature }) {
  const Icon = feature.icon;
  const row = feature.layout === "row";

  return (
    <Box
      component={Link}
      to={feature.path}
      className="liquid-glass liquid-glass-card liquid-glass-hover"
      sx={{
        gridColumn: { xs: "auto", md: feature.span === 3 ? "1 / -1" : "auto", lg: `span ${feature.span}` },
        display: "flex",
        flexDirection: row ? { xs: "column", lg: "row" } : "column",
        alignItems: row ? { xs: "flex-start", lg: "center" } : "stretch",
        justifyContent: "space-between",
        gap: 3,
        p: { xs: 3, md: 3.5 },
        borderRadius: "24px",
        color: "inherit",
        textDecoration: "none",
        minHeight: { lg: feature.span === 3 ? 0 : 300 },
      }}
    >
      <Box sx={{ maxWidth: row ? 440 : "none" }}>
        <Box
          className="liquid-chrome"
          sx={{ width: 40, height: 40, borderRadius: "12px", display: "grid", placeItems: "center", mb: 2.5 }}
        >
          <Icon sx={{ fontSize: 20, color: "#FFFFFF" }} />
        </Box>
        <Typography component="h3" sx={{ fontSize: "1.2rem", fontWeight: 500, letterSpacing: "-0.02em" }}>
          {feature.title}
        </Typography>
        <Typography sx={{ mt: 1, fontSize: "0.88rem", lineHeight: 1.7, color: colors.textSecondary }}>
          {feature.description}
        </Typography>
        <Stack direction="row" spacing={0.5} sx={{ mt: 2, alignItems: "center", color: colors.silver }}>
          <Typography sx={{ fontSize: "0.82rem", fontWeight: 500 }}>Open</Typography>
          <ArrowForwardRounded sx={{ fontSize: 15 }} />
        </Stack>
      </Box>
      <Box sx={{ flexShrink: 1, minWidth: 0, maxWidth: "100%", alignSelf: row ? { xs: "stretch", lg: "center" } : "stretch" }}>{feature.art}</Box>
    </Box>
  );
}

export default function Home() {
  const { isAuthenticated, user } = useAuth();
  const firstName = user?.name?.split(" ")[0];
  const collegeRef = useReveal();
  const featuresRef = useReveal({ threshold: 0.08 });

  return (
    <Box sx={{ maxWidth: 1240, mx: "auto", px: { xs: 2, sm: 3 } }}>
      {/* COLLEGE INFORMATION */}
      <Box
        ref={collegeRef}
        component="section"
        aria-label="College and department information"
        className="lg-reveal"
        sx={{
          mt: { xs: 1, md: 2 },
          px: { xs: 2.5, sm: 4 },
          py: { xs: 2.5, sm: 3 },
          borderRadius: "22px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: { xs: 2, sm: 3 },
        }}
      >
        <Box
          component="img"
          src="/gndec-logo.webp"
          alt="Guru Nanak Dev Engineering College logo"
          sx={{ display: "block", flexShrink: 0, width: "auto", height: { xs: 84, sm: 104, md: 118 } }}
        />
        <Box sx={{ minWidth: 0 }}>
          <Typography
            component="h2"
            className="liquid-chrome-text"
            sx={{ fontWeight: 600, fontSize: { xs: "0.92rem", sm: "1.2rem", md: "1.45rem" }, letterSpacing: { xs: "0.02em", sm: "0.06em" }, lineHeight: 1.3 }}
          >
            GURU NANAK DEV ENGINEERING COLLEGE
          </Typography>
          <Typography sx={{ mt: 0.5, fontWeight: 500, fontSize: { xs: "0.8rem", sm: "0.95rem" }, color: colors.text }}>
            Department of Computer Science and Engineering
          </Typography>
          <Typography sx={{ mt: 0.25, fontSize: { xs: "0.74rem", sm: "0.84rem" }, color: colors.textSecondary }}>
            Bidar, Karnataka, India
          </Typography>
        </Box>
      </Box>

      {/* PROJECT GUIDE AND TEAM */}
      <ProjectTeam />

      {/* HERO */}
      <Box component="section" sx={{ position: "relative", pt: { xs: 4, md: 5 }, textAlign: "center" }}>
        <Box
          className="liquid-glass-button-secondary"
          sx={{ display: "inline-flex", alignItems: "center", gap: 1, px: 1.75, py: 0.75, borderRadius: "999px", mb: { xs: 3, md: 4 } }}
        >
          <AutoAwesomeRounded sx={{ fontSize: 15, color: colors.silver }} />
          <Typography sx={{ fontSize: "0.78rem", fontWeight: 500, color: colors.silver }}>
            {isAuthenticated && firstName ? `Welcome back, ${firstName}` : "Your personal placement preparation platform"}
          </Typography>
        </Box>

        <Typography
          component="h1"
          className="liquid-chrome-text lg-hero-title"
          sx={{
            fontSize: { xs: "3.1rem", sm: "4.6rem", md: "6.2rem", lg: "7.4rem" },
            fontWeight: 400,
            lineHeight: 0.98,
            letterSpacing: "-0.055em",
            pb: 1,
            position: "relative",
            zIndex: 2,
          }}
        >
          Prepare. Practice.
          <br />
          <span className="hero-accent">Succeed.</span>
        </Typography>

        {/* Intro card below the heading */}
        <Box sx={{ position: "relative", maxWidth: 640, mx: "auto", mt: { xs: 2.5, md: 3.5 } }}>
          <Box
            className="liquid-glass liquid-glass-card liquid-reflection"
            sx={{ position: "relative", zIndex: 1, borderRadius: "26px", px: { xs: 3, sm: 6 }, py: { xs: 4, sm: 5 } }}
          >
            <Typography sx={{ fontSize: { xs: "0.95rem", md: "1.05rem" }, lineHeight: 1.75, color: colors.textSecondary }}>
              One platform for aptitude, coding, and interview preparation. Build your skills, measure your progress, and move closer to your dream career.
            </Typography>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mt: 3.5, justifyContent: "center" }}>
              <Button
                component={Link}
                to={isAuthenticated ? "/dashboard" : "/register"}
                className="liquid-glass-button"
                endIcon={<ArrowForwardRounded />}
                sx={{ px: 3, py: 1.25 }}
              >
                Start Preparing
              </Button>
              <Button
                component={Link}
                to={isAuthenticated ? "/explore" : "/about"}
                className="liquid-glass-button-secondary"
                sx={{ px: 3, py: 1.25 }}
              >
                Explore Platform
              </Button>
            </Stack>
          </Box>
        </Box>

        <Stack direction="row" sx={{ position: "relative", zIndex: 1, mt: 3.5, justifyContent: "center", flexWrap: "wrap", columnGap: 3, rowGap: 1 }}>
          {highlights.map((item) => (
            <Stack key={item} direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
              <CheckRounded sx={{ fontSize: 15, color: colors.silver }} />
              <Typography sx={{ fontSize: "0.82rem", color: colors.textSecondary }}>{item}</Typography>
            </Stack>
          ))}
        </Stack>
      </Box>

      {/* FEATURES */}
      <Box ref={featuresRef} component="section" className="lg-reveal" sx={{ mt: { xs: 10, md: 16 } }}>
        <Box sx={{ textAlign: "center", maxWidth: 640, mx: "auto", mb: { xs: 4, md: 6 } }}>
          <Typography sx={{ fontSize: "0.75rem", fontWeight: 600, letterSpacing: "0.22em", color: colors.textSecondary }}>
            PLATFORM
          </Typography>
          <Typography
            component="h2"
            sx={{ mt: 1.5, fontSize: { xs: "2rem", md: "3rem" }, fontWeight: 400, lineHeight: 1.1, letterSpacing: "-0.04em" }}
          >
            Everything you need to get placement ready.
          </Typography>
          <Typography sx={{ mt: 2, fontSize: "0.95rem", lineHeight: 1.7, color: colors.textSecondary }}>
            Six focused tools that work together, from your first quiz to your final interview.
          </Typography>
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "repeat(2, minmax(0, 1fr))", lg: "repeat(3, minmax(0, 1fr))" },
            gap: 2,
          }}
        >
          {features.map((feature) => (
            <FeatureCard key={feature.key} feature={feature} />
          ))}
        </Box>
      </Box>
    </Box>
  );
}