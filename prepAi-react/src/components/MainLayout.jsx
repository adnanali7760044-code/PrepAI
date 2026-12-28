import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate, useNavigationType } from "react-router-dom";
import { Alert, Box, Drawer, Snackbar } from "@mui/material";

import { useAuth } from "../features/auth/context/authContext";
import { clearDashboardCache } from "../features/dashboard/hooks/useDashboardData";
import { colors } from "../theme/tokens";
import useLocalStorage from "../hooks/useLocalStorage";
import Sidebar, { SIDEBAR_COLLAPSED_WIDTH, SIDEBAR_WIDTH } from "./layout/Sidebar";
import AppHeader from "./layout/AppHeader";
import SiteFooter from "./layout/SiteFooter";
import SearchDialog from "./layout/SearchDialog";
import { ProjectTeamPopover } from "./ProjectTeam";

const pageTitles = {
  "/": "Home",
  "/explore": "Explore",
  "/about": "About",
  "/dashboard": "Dashboard",
  "/aptitude": "Aptitude",
  "/coding": "Coding Practice",
  "/interview": "Interviews",
  "/profile": "Profile",
  "/settings": "Settings",
  "/login": "Login",
  "/register": "Register",
  "/verify-email": "Verify email",
  "/forgot-password": "Forgot password",
  "/reset-password": "Reset password",
};

// Working pages get the plain footer; marketing pages (Home, About, Explore,
// 404) get the call-to-action as in the reference.
const appPrefixes = [
  "/dashboard",
  "/aptitude",
  "/coding",
  "/interview",
  "/hr-interview",
  "/technical-interview",
  "/profile",
  "/settings",
  "/login",
  "/register",
  "/verify-email",
  "/forgot-password",
  "/reset-password",
];

export default function MainLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const { isAuthenticated, loading, logout, user } = useAuth();

  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useLocalStorage("prepai.sidebarCollapsed", false);
  const [team, setTeam] = useState({ anchorEl: null, placement: "center" });
  const [notice, setNotice] = useState(null);

  const { pathname } = location;
  const showCta = !appPrefixes.some((prefix) => pathname.startsWith(prefix));
  const sidebarWidth = collapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH;

  useEffect(() => {
    const pageName = pageTitles[pathname] || "Placement Preparation";
    document.title = `PrepAI - ${pageName}`;
  }, [pathname]);

  // New pages open at the top. Back and Forward keep their old position.
  useEffect(() => {
    if (navigationType !== "POP") window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  // Ctrl/Cmd + K opens search from anywhere.
  useEffect(() => {
    function onKeyDown(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  async function handleLogout() {
    try {
      await logout();
      clearDashboardCache();
      navigate("/", { replace: true });
    } catch (error) {
      setNotice({ severity: "error", text: error.message || "Could not log out. Please try again." });
    }
  }

  const openTeam = () => setTeam({ anchorEl: document.body, placement: "center" });

  const sidebarProps = {
    isAuthenticated,
    onOpenTeam: openTeam,
    onLogout: handleLogout,
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: colors.bg, overflowX: "clip" }}>
      {/* Page background */}
      <Box className="liquid-bg" aria-hidden="true">
      </Box>

      {/* Desktop: fixed, collapsible sidebar */}
      <Box
        component="aside"
        className="liquid-glass liquid-glass-dark"
        sx={{
          display: { xs: "none", md: "block" },
          position: "fixed",
          zIndex: 30,
          top: 12,
          bottom: 12,
          left: 12,
          width: sidebarWidth,
          borderRadius: "22px",
          transition: "width 0.35s cubic-bezier(.2,.8,.2,1)",
          overflow: "hidden",
        }}
      >
        <Sidebar
          {...sidebarProps}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((value) => !value)}
        />
      </Box>

      {/* Phones and small tablets: slide-out drawer */}
      <Drawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{ display: { md: "none" } }}
        slotProps={{
          paper: {
            className: "liquid-glass liquid-glass-dark",
            sx: { width: "min(86vw, 300px)", borderRadius: "0 22px 22px 0", border: "none" },
          },
        }}
      >
        <Sidebar
          {...sidebarProps}
          variant="drawer"
          onNavigate={() => setMobileOpen(false)}
          onClose={() => setMobileOpen(false)}
        />
      </Drawer>

      {/* Content column */}
      <Box
        sx={{
          position: "relative",
          zIndex: 1,
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          ml: { xs: 0, md: `${sidebarWidth + 12}px` },
          "--content-left": { xs: "0px", md: `${sidebarWidth + 12}px` },
          transition: "margin-left 0.35s cubic-bezier(.2,.8,.2,1)",
          minWidth: 0,
        }}
      >
        <AppHeader
          isAuthenticated={isAuthenticated}
          loading={loading}
          user={user}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenMenu={() => setMobileOpen(true)}
          onLogout={handleLogout}
        />

        <Box component="main" sx={{ position: "relative", flex: 1, pt: { xs: 2, md: 3 }, minWidth: 0 }}>
          {/* Re-keyed per route so each page fades in */}
          <Box key={pathname} className="lg-page" sx={{ pb: { xs: 2, md: 3 } }}>
            <Outlet />
          </Box>
        </Box>

        <SiteFooter showCta={showCta} isAuthenticated={isAuthenticated} onOpenTeam={openTeam} />
      </Box>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} isAuthenticated={isAuthenticated} />

      <ProjectTeamPopover
        anchorEl={team.anchorEl}
        placement={team.placement}
        onClose={() => setTeam({ anchorEl: null, placement: "center" })}
      />

      <Snackbar open={Boolean(notice)} autoHideDuration={9000} onClose={() => setNotice(null)}>
        <Alert severity={notice?.severity || "info"} onClose={() => setNotice(null)} sx={{ width: "100%", maxWidth: 560 }}>
          {notice?.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}
