import { Link as RouterLink } from "react-router-dom";
import { Box, Button, Typography } from "@mui/material";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";

import { colors } from "../../../theme/tokens";

// 404 page: giant chrome numerals with a glass card overlapping them, so the
// lower part of the numbers is seen blurred through the glass.
export default function NotFound() {
  return (
    <Box
      component="section"
      sx={{
        position: "relative",
        maxWidth: 1240,
        mx: "auto",
        px: { xs: 2, sm: 3 },
        pt: { xs: 4, md: 6 },
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
      }}
    >
      <Typography
        component="p"
        aria-hidden="true"
        className="liquid-chrome-text lg-hero-title"
        sx={{
          fontSize: { xs: "9rem", sm: "13rem", md: "17rem", lg: "19rem" },
          fontWeight: 400,
          lineHeight: 0.9,
          letterSpacing: "-0.04em",
          userSelect: "none",
          backgroundImage:
            "linear-gradient(180deg, #211747 0%, #7862C7 75%, #A591DE 100%) !important",
        }}
      >
        404
      </Typography>

      <Box
        className="liquid-glass liquid-glass-card liquid-reflection"
        sx={{
          position: "relative",
          zIndex: 1,
          mt: { xs: 2, md: 3 },
          width: "100%",
          maxWidth: 520,
          borderRadius: "24px",
          px: { xs: 3, sm: 5 },
          pt: { xs: 6, sm: 8, md: 9 },
          pb: { xs: 5, sm: 9 },
        }}
      >
        <Typography component="h1" sx={{ fontSize: { xs: "1.5rem", sm: "1.85rem" }, fontWeight: 400, letterSpacing: "-0.02em" }}>
          Oops, page not found
        </Typography>
        <Typography sx={{ mt: 1.5, fontSize: "0.9rem", lineHeight: 1.7, color: colors.textSecondary }}>
          The page you are looking for doesn&apos;t exist or has been moved. Head back home and keep preparing.
        </Typography>
        <Button
          component={RouterLink}
          to="/"
          className="liquid-glass-button"
          endIcon={<ArrowForwardRoundedIcon sx={{ fontSize: "17px !important" }} />}
          sx={{ mt: 3.5, px: 2.75, py: 1 }}
        >
          Back to homepage
        </Button>
      </Box>
    </Box>
  );
}
