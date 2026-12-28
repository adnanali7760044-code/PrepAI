import { Link as RouterLink } from "react-router-dom";
import { Box, Button, ButtonBase, Divider, Stack, Typography } from "@mui/material";
import SchoolRoundedIcon from "@mui/icons-material/SchoolRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";

import { colors } from "../../theme/tokens";
import useReveal from "../../hooks/useReveal";

const columns = [
  {
    title: "Main pages",
    links: [
      { label: "Home", to: "/" },
      { label: "Dashboard", to: "/dashboard" },
      { label: "Explore", to: "/explore" },
      { label: "About", to: "/about" },
    ],
  },
  {
    title: "Practice",
    links: [
      { label: "Aptitude", to: "/aptitude" },
      { label: "Coding", to: "/coding" },
      { label: "Technical interview", to: "/interview/technical" },
      { label: "HR interview", to: "/interview/hr" },
    ],
  },
  {
    title: "Utility pages",
    links: [
      { label: "Profile", to: "/profile" },
      { label: "Project Team", team: true },
      { label: "Coding history", to: "/coding/history" },
      { label: "Interview history", to: "/interview/history" },
    ],
  },
];

const linkSx = {
  display: "block",
  width: "fit-content",
  p: 0,
  fontFamily: "inherit",
  fontWeight: "inherit",
  fontSize: "0.86rem",
  lineHeight: 2,
  color: colors.textSecondary,
  textAlign: "left",
  textDecoration: "none",
  transition: "color 0.2s ease",
  "&:hover": { color: colors.text },
};

// Footer card with an optional call-to-action above the link columns.
export default function SiteFooter({ showCta, isAuthenticated, onOpenTeam }) {
  const revealRef = useReveal();
  const year = new Date().getFullYear();

  return (
    <Box
      component="footer"
      sx={{
        position: "relative",
        px: { xs: 2, sm: 3 },
        pt: { xs: 6, md: 9 },
        pb: { xs: 3, md: 5 },
      }}
    >
      <Box ref={revealRef} className="lg-reveal" sx={{ position: "relative", maxWidth: 1240, mx: "auto" }}>
        <Box
          className="liquid-glass liquid-glass-dark"
          sx={{
            position: "relative",
            zIndex: 1,
            borderRadius: { xs: "22px", md: "28px" },
            px: { xs: 3, sm: 5, md: 7 },
            pt: { xs: 4, md: 6 },
            pb: { xs: 3, md: 4 },
          }}
        >
          {showCta && (
            <>
              <Stack
                direction={{ xs: "column", md: "row" }}
                spacing={3}
                sx={{ alignItems: { xs: "flex-start", md: "center" }, justifyContent: "space-between", pb: { xs: 4, md: 6 } }}
              >
                <Box sx={{ maxWidth: 560 }}>
                  <Typography
                    component="h2"
                    sx={{
                      fontSize: { xs: "1.9rem", sm: "2.4rem", md: "2.75rem" },
                      fontWeight: 400,
                      lineHeight: 1.15,
                      letterSpacing: "-0.035em",
                      color: colors.text,
                    }}
                  >
                    Your placement journey starts today.
                  </Typography>
                  <Typography sx={{ mt: 1.5, fontSize: "0.92rem", lineHeight: 1.7, color: colors.textSecondary, maxWidth: 460 }}>
                    Practise aptitude, coding and interviews with AI feedback, and track every step of your progress in one place.
                  </Typography>
                </Box>
                <Button
                  component={RouterLink}
                  to={isAuthenticated ? "/dashboard" : "/register"}
                  className="liquid-glass-button"
                  endIcon={<ArrowForwardRoundedIcon />}
                  sx={{ px: 3, py: 1.25, flexShrink: 0 }}
                >
                  Start preparing
                </Button>
              </Stack>
              <Divider />
            </>
          )}

          {/* Columns */}
          <Box
            sx={{
              pt: { xs: 4, md: 5 },
              pb: { xs: 4, md: 5 },
              display: "grid",
              gridTemplateColumns: { xs: "1fr 1fr", md: "1.4fr 1fr 1fr 1fr" },
              gap: { xs: 4, md: 5 },
            }}
          >
            <Box sx={{ gridColumn: { xs: "1 / -1", md: "auto" } }}>
              <Stack direction="row" spacing={1.1} sx={{ alignItems: "center" }}>
                <Box className="liquid-chrome" sx={{ width: 32, height: 32, borderRadius: "10px", display: "grid", placeItems: "center" }}>
                  <SchoolRoundedIcon sx={{ fontSize: 19 }} />
                </Box>
                <Typography sx={{ fontWeight: 600, fontSize: "1.25rem", letterSpacing: "-0.02em" }}>PrepAI</Typography>
              </Stack>
              <Typography sx={{ mt: 1.5, fontSize: "0.86rem", lineHeight: 1.7, color: colors.textSecondary, maxWidth: 280 }}>
                One platform for aptitude, coding and interview preparation. Prepare. Practise. Succeed.
              </Typography>
            </Box>

            {columns.map((column) => (
              <Box key={column.title} component="nav" aria-label={column.title}>
                <Typography sx={{ mb: 1.25, fontSize: "0.88rem", fontWeight: 600, color: colors.text }}>{column.title}</Typography>
                {column.links.map((link) =>
                  link.team ? (
                    <ButtonBase key={link.label} onClick={onOpenTeam} sx={linkSx}>
                      {link.label}
                    </ButtonBase>
                  ) : (
                    <Box key={link.label} component={RouterLink} to={link.to} sx={linkSx}>
                      {link.label}
                    </Box>
                  )
                )}
              </Box>
            ))}
          </Box>

          <Divider />

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1}
            sx={{ pt: 3, alignItems: { xs: "flex-start", sm: "center" }, justifyContent: "space-between" }}
          >
            <Typography sx={{ fontSize: "0.8rem", color: colors.textSecondary }}>
              Copyright © {year} PrepAI | Built by the PrepAI project team
            </Typography>
            <Typography sx={{ fontSize: "0.8rem", color: colors.textSecondary }}>
              Dept. of CSE, Guru Nanak Dev Engineering College, Bidar
            </Typography>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}
