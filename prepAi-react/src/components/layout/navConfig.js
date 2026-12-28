import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import SpaceDashboardRoundedIcon from "@mui/icons-material/SpaceDashboardRounded";
import PsychologyRoundedIcon from "@mui/icons-material/PsychologyRounded";
import CodeRoundedIcon from "@mui/icons-material/CodeRounded";
import RecordVoiceOverRoundedIcon from "@mui/icons-material/RecordVoiceOverRounded";
import ExploreRoundedIcon from "@mui/icons-material/ExploreRounded";
import InfoRoundedIcon from "@mui/icons-material/InfoRounded";
import AccountCircleRoundedIcon from "@mui/icons-material/AccountCircleRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import MemoryRoundedIcon from "@mui/icons-material/MemoryRounded";
import Diversity3RoundedIcon from "@mui/icons-material/Diversity3Rounded";
import Groups2RoundedIcon from "@mui/icons-material/Groups2Rounded";

// One identity per module: icon, name, one-line description and a faint tint.
// Used by the sidebar, the module page headers, search and settings.
export const modules = {
  home: { label: "Home", path: "/", icon: HomeRoundedIcon, description: "Start here", tint: "#211747" },
  dashboard: {
    label: "Dashboard",
    path: "/dashboard",
    icon: SpaceDashboardRoundedIcon,
    description: "Your progress, activity and AI study plan in one place.",
    tint: "#211747",
  },
  explore: {
    label: "Explore",
    path: "/explore",
    icon: ExploreRoundedIcon,
    description: "Discover practice tracks, resources and what to learn next.",
    tint: "#3A3068",
  },
  aptitude: {
    label: "Aptitude",
    path: "/aptitude",
    icon: PsychologyRoundedIcon,
    description: "Quantitative, logical and verbal reasoning quizzes, generated for your level.",
    tint: "#211747",
  },
  coding: {
    label: "Coding",
    path: "/coding",
    icon: CodeRoundedIcon,
    description: "Solve programming problems in Python, C, C++, Java or JavaScript and run them for real.",
    tint: "#2D4367",
  },
  interviews: {
    label: "Interviews",
    path: "/interview",
    icon: RecordVoiceOverRoundedIcon,
    description: "AI mock interviews with feedback on every answer.",
    tint: "#3A3068",
  },
  technical: {
    label: "Technical interview",
    path: "/interview/technical",
    icon: MemoryRoundedIcon,
    description: "Answer core CS questions and get scored, model-answer feedback.",
    tint: "#3A3068",
  },
  hr: {
    label: "HR interview",
    path: "/interview/hr",
    icon: Diversity3RoundedIcon,
    description: "Practise behavioural and HR questions with sample answers and feedback.",
    tint: "#3A3068",
  },
  about: { label: "About", path: "/about", icon: InfoRoundedIcon, description: "About PrepAI", tint: "#211747" },
  team: { label: "Project Team", icon: Groups2RoundedIcon, description: "The people behind PrepAI", tint: "#211747" },
  profile: {
    label: "Profile",
    path: "/profile",
    icon: AccountCircleRoundedIcon,
    description: "Your details, skills and target role.",
    tint: "#211747",
  },
  settings: {
    label: "Settings",
    path: "/settings",
    icon: SettingsRoundedIcon,
    description: "Your learning preferences: language, difficulty, modes and more.",
    tint: "#211747",
  },
};

const isInterviewPath = (p) =>
  p.startsWith("/interview") || p.startsWith("/hr-interview") || p.startsWith("/technical-interview");

// Sidebar sections. `auth: true` items need a logged-in user.
export const sidebarSections = [
  {
    title: "Main",
    items: [
      { ...modules.home, match: (p) => p === "/" },
      { ...modules.dashboard, auth: true, match: (p) => p.startsWith("/dashboard") },
      { ...modules.explore, auth: true, match: (p) => p.startsWith("/explore") },
    ],
  },
  {
    title: "Learning Modules",
    items: [
      { ...modules.aptitude, auth: true, match: (p) => p.startsWith("/aptitude") },
      { ...modules.coding, auth: true, match: (p) => p.startsWith("/coding") },
      { ...modules.interviews, auth: true, match: isInterviewPath },
    ],
  },
  {
    title: "Other",
    items: [
      { ...modules.about, match: (p) => p.startsWith("/about") },
      { ...modules.team, action: "team", match: () => false },
    ],
  },
];

export const bottomNav = [
  { ...modules.profile, auth: true, match: (p) => p.startsWith("/profile") },
  { ...modules.settings, auth: true, match: (p) => p.startsWith("/settings") },
];

// Everything the search dialog can jump to.
export const searchTargets = [
  { label: "Home", path: "/", icon: HomeRoundedIcon, hint: "Landing page" },
  { label: "Dashboard", path: "/dashboard", icon: SpaceDashboardRoundedIcon, hint: "Your progress and AI study plan", auth: true },
  { label: "Aptitude practice", path: "/aptitude", icon: PsychologyRoundedIcon, hint: "Start a quiz", auth: true },
  { label: "Coding practice", path: "/coding", icon: CodeRoundedIcon, hint: "Solve coding problems", auth: true },
  { label: "Coding history", path: "/coding/history", icon: HistoryRoundedIcon, hint: "Past coding attempts", auth: true },
  { label: "Technical interview", path: "/interview/technical", icon: MemoryRoundedIcon, hint: "AI mock technical interview", auth: true },
  { label: "HR interview", path: "/interview/hr", icon: Diversity3RoundedIcon, hint: "AI mock HR interview", auth: true },
  { label: "Interview history", path: "/interview/history", icon: HistoryRoundedIcon, hint: "Past interview sessions", auth: true },
  { label: "Interviews", path: "/interview", icon: RecordVoiceOverRoundedIcon, hint: "All interview options", auth: true },
  { label: "Explore", path: "/explore", icon: ExploreRoundedIcon, hint: "Discover resources", auth: true },
  { label: "Profile", path: "/profile", icon: AccountCircleRoundedIcon, hint: "Your details", auth: true },
  { label: "Settings", path: "/settings", icon: SettingsRoundedIcon, hint: "Learning preferences", auth: true },
  { label: "About", path: "/about", icon: InfoRoundedIcon, hint: "About PrepAI" },
];

// Labels for breadcrumb segments.
const segmentLabels = {
  dashboard: "Dashboard",
  aptitude: "Aptitude",
  coding: "Coding",
  history: "History",
  problem: "Problem",
  set: "Problem set",
  interview: "Interviews",
  hr: "HR",
  technical: "Technical",
  "hr-interview": "HR interview",
  "technical-interview": "Technical interview",
  profile: "Profile",
  settings: "Settings",
  explore: "Explore",
  about: "About",
  login: "Log in",
  register: "Register",
  "verify-email": "Verify email",
  "forgot-password": "Forgot password",
  "reset-password": "Reset password",
  result: "Result",
  list: "List",
};

// Cumulative paths that are real pages, so breadcrumbs never link to a 404.
const linkablePaths = new Set([
  "/dashboard",
  "/aptitude",
  "/coding",
  "/coding/history",
  "/interview",
  "/interview/hr",
  "/interview/technical",
  "/interview/history",
  "/profile",
  "/settings",
  "/explore",
  "/about",
]);

// "/coding/problem/65f..." -> [{label:"Coding", path:"/coding"}, {label:"Problem"}, {label:"Details"}]
export function getBreadcrumbs(pathname) {
  const parts = pathname.split("/").filter(Boolean);
  return parts.map((part, index) => {
    const path = "/" + parts.slice(0, index + 1).join("/");
    const isLast = index === parts.length - 1;
    return {
      label: segmentLabels[part] || "Details",
      path: !isLast && linkablePaths.has(path) ? path : null,
    };
  });
}
