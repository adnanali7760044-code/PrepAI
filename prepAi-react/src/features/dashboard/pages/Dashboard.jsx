import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";
import InsightsRoundedIcon from "@mui/icons-material/InsightsRounded";

import { useAuth } from "../../auth/context/authContext";
import { colors, radii } from "../../../theme/tokens";
import { primaryPillSx, roundIconButtonSx } from "../../../components/ui/styles";
import useDashboardData from "../hooks/useDashboardData";
import useStudyPlan from "../hooks/useStudyPlan";
import { MODULES, MODULE_ORDER, deriveActivity, flattenActivity, isToday, orderModules } from "../utils/activity";
import { modules as appModules } from "../../../components/layout/navConfig";

const DashboardModuleIcon = appModules.dashboard.icon;
import { buildReportCsv, downloadTextFile } from "../utils/report";
import FilterPill from "../components/FilterPill";
import ActivityCard from "../components/ActivityCard";
import StudyPlanCard from "../components/StudyPlanCard";
import TodayNoteWidget from "../components/TodayNoteWidget";
import ModuleProgressWidget from "../components/ModuleProgressWidget";
import ActivityChartWidget from "../components/ActivityChartWidget";

const PAGE_SIZE = 6;

const moduleOptions = [
  { value: "all", label: "All modules", dot: colors.success },
  ...MODULE_ORDER.map((key) => ({ value: key, label: MODULES[key].label, dot: MODULES[key].color })),
];

const periodOptions = [
  { value: "all", label: "All time" },
  { value: "today", label: "Today" },
  { value: "week", label: "Last 7 days" },
  { value: "month", label: "Last 30 days" },
];

const sortOptions = [
  { value: "newest", label: "Newest first" },
  { value: "best", label: "Highest score" },
  { value: "weakest", label: "Lowest score" },
];

const DEFAULT_FILTERS = { module: "all", period: "all", sort: "newest" };

function withinPeriod(date, period) {
  if (period === "all") return true;
  if (!date) return false;
  if (period === "today") return isToday(date);
  const days = period === "week" ? 7 : 30;
  return Date.now() - date.getTime() <= days * 24 * 60 * 60 * 1000;
}

function sortItems(items, sort) {
  if (sort === "newest") return items;
  const withScore = items.filter((item) => item.percent != null);
  const withoutScore = items.filter((item) => item.percent == null);
  withScore.sort((a, b) => (sort === "best" ? b.percent - a.percent : a.percent - b.percent));
  return [...withScore, ...withoutScore];
}

function StartPracticeButton() {
  const navigate = useNavigate();
  const { preferences } = useAuth();
  const [anchorEl, setAnchorEl] = useState(null);
  const preferred = preferences?.modules || [];

  return (
    <>
      <Button
        onClick={(event) => setAnchorEl(event.currentTarget)}
        startIcon={<AddRoundedIcon />}
        aria-haspopup="true"
        className="liquid-glass-button"
        sx={primaryPillSx}
      >
        Start practice
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        sx={{ "& .MuiMenu-paper": { mt: "8px", minWidth: 240 } }}
      >
        {orderModules(preferred).map((key) => {
          const { icon: Icon, color, noun, practicePath } = MODULES[key];
          return (
            <MenuItem
              key={key}
              onClick={() => {
                setAnchorEl(null);
                navigate(practicePath);
              }}
            >
              <ListItemIcon sx={{ color }}>
                <Icon fontSize="small" />
              </ListItemIcon>
              <ListItemText
                primary={key === "coding" ? "Coding problem" : noun}
                secondary={preferred.includes(key) ? "Preferred" : null}
                sx={{ "& .MuiListItemText-primary": { fontSize: "0.88rem", fontWeight: 600 } }}
              />
            </MenuItem>
          );
        })}
      </Menu>
    </>
  );
}

function EmptyActivity({ filtered, onReset }) {
  const navigate = useNavigate();
  return (
    <Stack
      sx={{
        alignItems: "center",
        textAlign: "center",
        gap: 1.25,
        py: 6,
        px: 3,
        borderRadius: radii.xl,
        border: "1px dashed rgba(120,98,199,0.16)",
        bgcolor: "rgba(44,30,120,0.135)",
        backdropFilter: "blur(16px)",
      }}
    >
      <InsightsRoundedIcon sx={{ fontSize: 40, color: colors.highlight }} />
      <Typography sx={{ fontWeight: 600, color: colors.text }}>
        {filtered ? "No sessions match these filters" : "No practice sessions yet"}
      </Typography>
      <Typography sx={{ maxWidth: 420, fontSize: "0.85rem", color: colors.textSecondary }}>
        {filtered
          ? "Try a different module or time period."
          : "Complete a quiz, coding problem or mock interview and it will appear here with your score."}
      </Typography>
      {filtered ? (
        <Button onClick={onReset} sx={{ mt: 1, borderRadius: radii.pill }}>
          Reset filters
        </Button>
      ) : (
        <Button variant="contained" onClick={() => navigate("/aptitude")} sx={{ mt: 1, borderRadius: radii.pill }}>
          Take your first quiz
        </Button>
      )}
    </Stack>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { analytics, activity, loading, error, reload } = useDashboardData({ fresh: true });
  const studyPlan = useStudyPlan();

  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [visible, setVisible] = useState(PAGE_SIZE);

  const allItems = useMemo(() => flattenActivity(analytics), [analytics]);
  const chartData = useMemo(() => activity || deriveActivity(analytics), [activity, analytics]);

  const items = useMemo(() => {
    const filtered = allItems.filter(
      (item) =>
        (filters.module === "all" || item.module.key === filters.module) &&
        withinPeriod(item.date, filters.period)
    );
    return sortItems(filtered, filters.sort);
  }, [allItems, filters]);

  const isFiltered =
    filters.module !== DEFAULT_FILTERS.module ||
    filters.period !== DEFAULT_FILTERS.period ||
    filters.sort !== DEFAULT_FILTERS.sort;

  const setFilter = (key) => (value) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setVisible(PAGE_SIZE);
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setVisible(PAGE_SIZE);
  };

  function downloadReport() {
    const csv = buildReportCsv({ analytics, activity: chartData, userName: user?.name });
    const date = new Date().toISOString().slice(0, 10);
    downloadTextFile(csv, `PrepAI-report-${date}.csv`);
  }

  const firstName = (user?.name || "").trim().split(/\s+/)[0];
  const shown = items.slice(0, visible);
  const planCard = (
    <StudyPlanCard key="study-plan" studyPlan={studyPlan} accuracy={analytics?.aptitude?.averageScore ?? null} />
  );

  // As in the reference, the highlighted card sits second in the list.
  const showPlanInList = !isFiltered;
  const listChildren = shown.map((item) => <ActivityCard key={item.id} item={item} />);
  if (showPlanInList) listChildren.splice(Math.min(1, listChildren.length), 0, planCard);

  return (
    <Box sx={{ px: { xs: 2, sm: 3, lg: 4 }, maxWidth: 1520, mx: "auto" }}>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "minmax(0, 1fr)", lg: "minmax(0, 1fr) 340px", xl: "minmax(0, 1fr) 372px" },
          gap: { xs: 3, lg: 3.5 },
          alignItems: "start",
        }}
      >
        {/* Main column */}
        <Box sx={{ minWidth: 0 }}>
          {firstName && (
            <Typography sx={{ fontSize: "0.85rem", fontWeight: 600, color: colors.textSecondary }}>
              Welcome back, {firstName}
            </Typography>
          )}

          <Stack direction="row" spacing={2} sx={{ alignItems: "center", mt: 1 }}>
          <Box
            aria-hidden="true"
            className="liquid-chrome liquid-glass-border"
            sx={{
              width: { xs: 52, md: 64 },
              height: { xs: 52, md: 64 },
              flexShrink: 0,
              borderRadius: "18px",
              display: { xs: "none", sm: "grid" },
              placeItems: "center",
              color: "#FFFFFF",
            }}
          >
            <DashboardModuleIcon sx={{ fontSize: { xs: 28, md: 34 } }} />
          </Box>
          <Typography
            component="h1"
            className="liquid-chrome-text"
            sx={{
              mt: 0.5,
              fontSize: { xs: "2.2rem", sm: "2.8rem", md: "3.4rem" },
              fontWeight: 400,
              lineHeight: 1.05,
              letterSpacing: "-0.045em",
            }}
          >
            Prepare Smart, Get Placed!
          </Typography>
          </Stack>

          <Typography
            sx={{ mt: 1.25, maxWidth: 520, fontSize: { xs: "0.88rem", md: "0.95rem" }, lineHeight: 1.65, color: colors.textSecondary }}
          >
            Practise aptitude, coding and interviews in one place, and let AI plan your next step towards placement.
          </Typography>

          {/* Filters + Start practice */}
          <Stack
            direction="row"
            sx={{ mt: 3.5, mb: 2.5, alignItems: "center", flexWrap: "wrap", gap: 1.25 }}
          >
            <FilterPill label="Module" value={filters.module} options={moduleOptions} onChange={setFilter("module")} />
            <FilterPill label="Period" value={filters.period} options={periodOptions} onChange={setFilter("period")} />
            <FilterPill label="Sort" value={filters.sort} options={sortOptions} onChange={setFilter("sort")} />
            <Tooltip title={isFiltered ? "Reset filters" : "Filters are at their defaults"}>
              <span>
                <IconButton
                  aria-label="Reset filters"
                  onClick={resetFilters}
                  disabled={!isFiltered}
                  className="liquid-glass-button-secondary"
                  sx={{ ...roundIconButtonSx, width: 38, height: 38, "&.Mui-disabled": { color: colors.textMuted, opacity: 0.6 } }}
                >
                  <TuneRoundedIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </span>
            </Tooltip>
            <Box sx={{ flex: 1, minWidth: { xs: "100%", sm: 0 } }} />
            <StartPracticeButton />
          </Stack>

          {error && (
            <Alert
              severity="error"
              sx={{ mb: 2 }}
              action={
                <Button color="inherit" size="small" onClick={reload}>
                  Retry
                </Button>
              }
            >
              {error}
            </Alert>
          )}

          {loading ? (
            <Box sx={{ py: 10, display: "grid", placeItems: "center" }}>
              <CircularProgress aria-label="Loading your dashboard" />
            </Box>
          ) : (
            <Stack spacing={1.75}>
              {listChildren}
              {shown.length === 0 && <EmptyActivity filtered={isFiltered && allItems.length > 0} onReset={resetFilters} />}
              {isFiltered && planCard}
              {items.length > visible && (
                <Button
                  onClick={() => setVisible((count) => count + PAGE_SIZE)}
                  className="liquid-glass-button-secondary"
                  sx={{ alignSelf: "center", borderRadius: radii.pill, px: 3 }}
                >
                  Show more ({items.length - visible} left)
                </Button>
              )}
            </Stack>
          )}
        </Box>

        {/* Right widgets */}
        <Box
          component="aside"
          aria-label="Dashboard widgets"
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "repeat(2, minmax(0, 1fr))", lg: "minmax(0, 1fr)" },
            gap: 2.25,
          }}
        >
          <TodayNoteWidget key={user?.id || user?._id || "guest"} userId={user?.id || user?._id} plan={studyPlan.plan} />
          <ModuleProgressWidget analytics={analytics} />
          <Box sx={{ gridColumn: { sm: "1 / -1", lg: "auto" } }}>
            <ActivityChartWidget activity={chartData} onReport={downloadReport} reportDisabled={loading || !analytics} />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
