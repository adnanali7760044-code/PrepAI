import { Link as RouterLink, useLocation } from "react-router-dom";
import { Box, ButtonBase, IconButton, Stack, Tooltip, Typography } from "@mui/material";
import SchoolRoundedIcon from "@mui/icons-material/SchoolRounded";
import KeyboardDoubleArrowLeftRoundedIcon from "@mui/icons-material/KeyboardDoubleArrowLeftRounded";
import KeyboardDoubleArrowRightRoundedIcon from "@mui/icons-material/KeyboardDoubleArrowRightRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import LoginRoundedIcon from "@mui/icons-material/LoginRounded";
import PersonAddAlt1RoundedIcon from "@mui/icons-material/PersonAddAlt1Rounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";

import { colors, radii } from "../../theme/tokens";
import { bottomNav, sidebarSections } from "./navConfig";

export const SIDEBAR_WIDTH = 264;
export const SIDEBAR_COLLAPSED_WIDTH = 84;

// Project Team is now shown on the home page, so it is hidden from the sidebar.
const isVisible = (item) => item.action !== "team";

function Brand({ collapsed, onNavigate }) {
  return (
    <Box
      component={RouterLink}
      to="/"
      onClick={onNavigate}
      aria-label="PrepAI home"
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.25,
        minWidth: 0,
        color: colors.text,
        textDecoration: "none",
      }}
    >
      <Box
        className="liquid-chrome"
        sx={{
          width: 40,
          height: 40,
          flexShrink: 0,
          borderRadius: "13px",
          display: "grid",
          placeItems: "center",
        }}
      >
        <SchoolRoundedIcon sx={{ fontSize: 23 }} />
      </Box>
      {!collapsed && (
        <Box sx={{ minWidth: 0 }}>
          <Typography
            className="liquid-chrome-text"
            sx={{ fontWeight: 600, fontSize: "1.65rem", lineHeight: 1, letterSpacing: "-0.01em" }}
          >
            PrepAI
          </Typography>
          <Typography sx={{ fontSize: "0.8rem", color: colors.textSecondary, mt: 0.25, whiteSpace: "nowrap" }}>
            Placement preparation
          </Typography>
        </Box>
      )}
    </Box>
  );
}

// One row of the sidebar: a link, or a button for actions like Log out.
function NavItem({ item, active, collapsed, onClick, tone }) {
  const Icon = item.icon;
  const isLink = Boolean(item.path) && !item.action;

  const row = (
    <ButtonBase
      component={isLink ? RouterLink : "button"}
      to={isLink ? item.path : undefined}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      aria-label={collapsed ? item.label : undefined}
      className={active ? "liquid-glass liquid-glass-light liquid-glass-active" : undefined}
      sx={{
        position: "relative",
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: collapsed ? "center" : "flex-start",
        gap: 1.5,
        px: collapsed ? 0 : 1.5,
        py: 1.05,
        borderRadius: radii.md,
        color: tone === "danger" ? colors.danger : active ? colors.text : colors.silver,
        fontFamily: "inherit",
        textAlign: "left",
        transition: "color 0.25s ease, background-color 0.3s ease, transform 0.25s ease",
        "& .nav-icon": {
          transition: "transform 0.3s cubic-bezier(.2,.8,.2,1), filter 0.3s ease",
        },
        "&:hover": {
          color: tone === "danger" ? "#732121" : colors.text,
          bgcolor: active ? undefined : "rgba(120,98,199,0.05)",
        },
        "&:hover .nav-icon": {
          transform: collapsed ? "scale(1.1)" : "translateX(2px) scale(1.06)",
          filter: "drop-shadow(0 0 8px rgba(33,23,71,0.45))",
        },
        // Chrome indicator for the current page.
        "&::before": active
          ? {
              content: '""',
              position: "absolute",
              left: collapsed ? 6 : -10,
              top: "22%",
              bottom: "22%",
              width: 3,
              borderRadius: 3,
              background: "linear-gradient(180deg, #7862C7 0%, #B79AD6 100%)",
              boxShadow: "0 0 10px rgba(33,23,71,0.55)",
              zIndex: 1,
            }
          : undefined,
      }}
    >
      <Icon className="nav-icon" sx={{ fontSize: 22, flexShrink: 0 }} />
      {!collapsed && (
        <Typography
          component="span"
          sx={{ fontSize: "1.08rem", fontWeight: active ? 700 : 600, whiteSpace: "nowrap", letterSpacing: "0.01em" }}
        >
          {item.label}
        </Typography>
      )}
    </ButtonBase>
  );

  return collapsed ? (
    <Tooltip title={item.label} placement="right" arrow>
      {row}
    </Tooltip>
  ) : (
    row
  );
}

function SectionTitle({ children, collapsed }) {
  if (collapsed) {
    return <Box aria-hidden="true" sx={{ height: 1, mx: 2.5, my: 1.25, bgcolor: colors.borderSoft }} />;
  }
  return (
    <Typography
      component="h2"
      sx={{
        px: 1.5,
        pt: 1.75,
        pb: 0.75,
        fontSize: "0.78rem",
        fontWeight: 700,
        letterSpacing: "0.16em",
        textTransform: "uppercase",
        color: colors.textSecondary,
      }}
    >
      {children}
    </Typography>
  );
}

// The vertical navigation. Used fixed on desktop and inside a drawer on phones.
export default function Sidebar({
  collapsed = false,
  isAuthenticated,
  onToggleCollapse,
  onLogout,
  onNavigate,
  onClose,
  variant = "fixed",
}) {
  const { pathname } = useLocation();

  return (
    <Box
      component="nav"
      aria-label="Main navigation"
      sx={{ height: "100%", display: "flex", flexDirection: "column", px: collapsed ? 1.25 : 2, py: 2.25 }}
    >
      {/* Brand + collapse control */}
      <Stack
        direction={collapsed ? "column" : "row"}
        sx={{ alignItems: "center", justifyContent: "space-between", gap: 1.25, px: collapsed ? 0 : 0.5, pb: 1.5 }}
      >
        <Brand collapsed={collapsed} onNavigate={onNavigate} />
        {variant === "fixed" ? (
          <Tooltip title={collapsed ? "Expand sidebar" : "Collapse sidebar"} placement="right">
            <IconButton
              onClick={onToggleCollapse}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!collapsed}
              className="liquid-glass-icon"
              sx={{ width: 34, height: 34, color: colors.silver, "&:hover": { color: colors.text } }}
            >
              {collapsed ? (
                <KeyboardDoubleArrowRightRoundedIcon sx={{ fontSize: 20 }} />
              ) : (
                <KeyboardDoubleArrowLeftRoundedIcon sx={{ fontSize: 20 }} />
              )}
            </IconButton>
          </Tooltip>
        ) : (
          <IconButton onClick={onClose} aria-label="Close menu" sx={{ color: colors.silver }}>
            <CloseRoundedIcon />
          </IconButton>
        )}
      </Stack>

      {/* Sections */}
      <Box sx={{ flex: 1, overflowY: "auto", overflowX: "hidden", mx: -0.5, px: 0.5, pl: collapsed ? 0.5 : 1.25 }}>
        {sidebarSections.map((section) => {
          // Guests see every module too; protected pages ask them to log in.
          const items = section.items.filter(isVisible);
          // Skip the heading if a section has nothing left to show.
          if (items.length === 0) return null;
          return (
            <Box key={section.title} component="section" aria-label={section.title}>
              <SectionTitle collapsed={collapsed}>{section.title}</SectionTitle>
              <Stack spacing={0.35}>
                {items.map((item) => (
                  <NavItem
                    key={item.label}
                    item={item}
                    active={item.match(pathname)}
                    collapsed={collapsed}
                    onClick={onNavigate}
                  />
                ))}
              </Stack>
            </Box>
          );
        })}
      </Box>

      {/* Bottom: account */}
      <Box sx={{ pt: 1.5, mt: 1, borderTop: `1px solid ${colors.borderSoft}`, pl: collapsed ? 0 : 1.25 }}>
        <Stack spacing={0.35}>
          {isAuthenticated ? (
            <>
              {bottomNav.filter(isVisible).map((item) => (
                <NavItem
                  key={item.label}
                  item={item}
                  active={item.match(pathname)}
                  collapsed={collapsed}
                  onClick={onNavigate}
                />
              ))}
              <NavItem
                item={{ label: "Log out", icon: LogoutRoundedIcon, action: "logout" }}
                collapsed={collapsed}
                tone="danger"
                onClick={() => {
                  onNavigate?.();
                  onLogout?.();
                }}
              />
            </>
          ) : (
            <>
              <NavItem
                item={{ label: "Log in", path: "/login", icon: LoginRoundedIcon }}
                active={pathname === "/login"}
                collapsed={collapsed}
                onClick={onNavigate}
              />
              <NavItem
                item={{ label: "Create account", path: "/register", icon: PersonAddAlt1RoundedIcon }}
                active={pathname === "/register"}
                collapsed={collapsed}
                onClick={onNavigate}
              />
            </>
          )}
        </Stack>
      </Box>
    </Box>
  );
}