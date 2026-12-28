import { Link as RouterLink, useLocation } from "react-router-dom";
import { Box, Stack } from "@mui/material";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";

import { colors } from "../../theme/tokens";
import { getBreadcrumbs } from "./navConfig";

const crumbSx = {
  fontSize: "0.78rem",
  fontWeight: 500,
  color: colors.textSecondary,
  textDecoration: "none",
  transition: "color 0.2s ease",
};

// Small "Home > Section > Page" trail shown above inner pages.
export default function Breadcrumbs() {
  const { pathname } = useLocation();
  const crumbs = getBreadcrumbs(pathname);
  if (!crumbs.length) return null;

  return (
    <Box component="nav" aria-label="Breadcrumb" sx={{ display: "flex", alignItems: "center", gap: 0.75, flexWrap: "wrap" }}>
      <Box component={RouterLink} to="/" sx={{ ...crumbSx, "&:hover": { color: colors.text } }}>
        Home
      </Box>
      {crumbs.map((crumb, index) => (
        <Stack key={`${crumb.label}-${index}`} direction="row" sx={{ alignItems: "center", gap: 0.75 }}>
          <ChevronRightRoundedIcon sx={{ fontSize: 14, color: colors.textMuted }} />
          {crumb.path ? (
            <Box component={RouterLink} to={crumb.path} sx={{ ...crumbSx, "&:hover": { color: colors.text } }}>
              {crumb.label}
            </Box>
          ) : (
            <Box component="span" aria-current="page" sx={{ ...crumbSx, color: colors.text }}>
              {crumb.label}
            </Box>
          )}
        </Stack>
      ))}
    </Box>
  );
}
