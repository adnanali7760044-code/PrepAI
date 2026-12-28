import { useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  ButtonBase,
  Divider,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import AccountCircleRoundedIcon from "@mui/icons-material/AccountCircleRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import VerifiedRoundedIcon from "@mui/icons-material/VerifiedRounded";

import { colors } from "../../theme/tokens";
import NotificationsMenu from "./NotificationsMenu";
import Breadcrumbs from "./Breadcrumbs";
import InitialsAvatar from "../ui/InitialsAvatar";
import { roundIconButtonSx } from "../ui/styles";

function UserMenu({ user, onLogout }) {
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const name = user?.name || "Student";
  const go = (path) => {
    setAnchorEl(null);
    navigate(path);
  };

  return (
    <>
      <Tooltip title="Account">
        <ButtonBase
          onClick={(event) => setAnchorEl(event.currentTarget)}
          aria-label="Open account menu"
          aria-haspopup="true"
          sx={{
            borderRadius: "50%",
            p: "2px",
            background: "linear-gradient(135deg, #7862C7 0%, #B79AD6 50%, #F5F1FC 100%)",
            boxShadow: "0 0 18px -6px rgba(33,23,71,0.45)",
            transition: "box-shadow 0.3s ease",
            "&:hover": { boxShadow: "0 0 24px -4px rgba(33,23,71,0.6)" },
          }}
        >
          <InitialsAvatar name={name} index={0} size={34} ring="#FFFFFF" />
        </ButtonBase>
      </Tooltip>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        sx={{ "& .MuiMenu-paper": { mt: "10px", minWidth: 240 } }}
      >
        <Box sx={{ px: 2, py: 1.25 }}>
          <Typography sx={{ fontWeight: 700, fontSize: "1.05rem", color: colors.text }}>{name}</Typography>
          {user?.email && (
            <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
              <Typography sx={{ fontSize: "0.92rem", color: colors.textSecondary }}>{user.email}</Typography>
              {user.emailVerified && (
                <Tooltip title="Email verified">
                  <VerifiedRoundedIcon sx={{ fontSize: 15, color: colors.success }} />
                </Tooltip>
              )}
            </Stack>
          )}
        </Box>
        <Divider />
        <MenuItem onClick={() => go("/profile")}>
          <ListItemIcon>
            <AccountCircleRoundedIcon fontSize="small" />
          </ListItemIcon>
          Profile
        </MenuItem>
        <MenuItem onClick={() => go("/settings")}>
          <ListItemIcon>
            <SettingsRoundedIcon fontSize="small" />
          </ListItemIcon>
          Settings
        </MenuItem>
        <MenuItem
          onClick={() => {
            setAnchorEl(null);
            onLogout();
          }}
          sx={{ color: colors.danger }}
        >
          <ListItemIcon sx={{ color: "inherit" }}>
            <LogoutRoundedIcon fontSize="small" />
          </ListItemIcon>
          Log out
        </MenuItem>
      </Menu>
    </>
  );
}

// Minimal top header: breadcrumbs on the left; search, notifications and the
// account on the right. Module links live only in the sidebar.
export default function AppHeader({ isAuthenticated, loading, user, onOpenSearch, onOpenMenu, onLogout }) {
  return (
    <Box
      component="header"
      sx={{
        position: "sticky",
        top: 0,
        zIndex: 20,
        px: { xs: 1.5, sm: 2.5, md: 3 },
        pt: { xs: 1.25, md: 1.75 },
        // Covers the strip above and beside the glass bar, so page content
        // fades out behind the header and never shows above it.
        "&::before": {
          content: '""',
          position: "absolute",
          zIndex: -1,
          inset: 0,
          bottom: "-14px",
          pointerEvents: "none",
          background: "var(--page-gradient)",
          // Same size and origin as the page background, so the two line up.
          backgroundSize: "100vw 100vh",
          backgroundPosition: "calc(var(--content-left, 0px) * -1) 0",
          // Soft left and bottom edges, so the header melts into the page.
          maskImage: "linear-gradient(90deg, transparent 0, #000 22px), linear-gradient(180deg, #000 72%, transparent 100%)",
          maskComposite: "intersect",
        },
      }}
    >
      <Box
        className="liquid-glass liquid-glass-nav"
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          minHeight: 60,
          px: { xs: 1, sm: 1.75 },
          borderRadius: "18px",
        }}
      >
        {/* Phones and tablets: open the sidebar drawer */}
        <IconButton
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
          sx={{ display: { xs: "inline-flex", md: "none" }, color: colors.text }}
        >
          <MenuRoundedIcon />
        </IconButton>
        <Box
          component={RouterLink}
          to="/"
          sx={{ display: { xs: "flex", md: "none" }, alignItems: "center", gap: 1, textDecoration: "none" }}
        >
          <Typography className="liquid-chrome-text" sx={{ fontWeight: 600, fontSize: "1.45rem" }}>
            PrepAI
          </Typography>
        </Box>

        <Box sx={{ flex: 1, minWidth: 0, display: { xs: "none", md: "block" } }}>
          <Breadcrumbs />
        </Box>
        <Box sx={{ flex: 1, display: { xs: "block", md: "none" } }} />

        <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexShrink: 0 }}>
          <Tooltip title="Search (Ctrl + K)">
            <IconButton
              aria-label="Search PrepAI"
              onClick={onOpenSearch}
              className="liquid-glass-button-secondary"
              sx={roundIconButtonSx}
            >
              <SearchRoundedIcon sx={{ fontSize: 19 }} />
            </IconButton>
          </Tooltip>

          {isAuthenticated && <NotificationsMenu isAuthenticated={isAuthenticated} />}

          {!loading && isAuthenticated && <UserMenu user={user} onLogout={onLogout} />}

          {!loading && !isAuthenticated && (
            <>
              <Button
                component={RouterLink}
                to="/login"
                sx={{ display: { xs: "none", sm: "inline-flex" }, color: colors.text, fontSize: "1rem", px: 1.75 }}
              >
                Log in
              </Button>
              <Button
                component={RouterLink}
                to="/register"
                className="liquid-glass-button"
                endIcon={<ArrowForwardRoundedIcon />}
                sx={{ px: 2, fontSize: "1rem" }}
              >
                Get started
              </Button>
            </>
          )}
        </Stack>
      </Box>
    </Box>
  );
}
