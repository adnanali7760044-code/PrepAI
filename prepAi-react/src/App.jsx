
import { lazy, Suspense } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useParams,
} from "react-router-dom";

import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { Box, CircularProgress } from "@mui/material";
import theme from "./theme/theme";
import { useAuth } from "./features/auth/context/authContext";

import MainLayout from "./components/MainLayout";

const Home = lazy(() => import("./features/dashboard/pages/Home"));
const About = lazy(() => import("./features/dashboard/pages/About"));
const Explore = lazy(() => import("./features/dashboard/pages/Explore"));
const Dashboard = lazy(() => import("./features/dashboard/pages/Dashboard"));
const Aptitude = lazy(() => import("./features/aptitude/pages/Aptitude"));
const Coding = lazy(() => import("./features/coding/pages/coding"));
const Interview = lazy(() => import("./features/interview/pages/Interview"));
const HRInterview = lazy(() => import("./features/interview/pages/HRInterview"));
const Profile = lazy(() => import("./features/profile/pages/Profile"));
const Login = lazy(() => import("./features/auth/pages/Login"));
const Register = lazy(() => import("./features/auth/pages/Register"));
const CodingHistory = lazy(() => import("./features/coding/pages/History"));
const CodingProblem = lazy(() =>
  import("./features/coding/pages/codingproblem")
);
const TechSetup = lazy(() => import("./features/interview/pages/techSetup"));
const History = lazy(() => import("./features/interview/pages/History"));
const NotFound = lazy(() => import("./features/dashboard/pages/NotFound"));
const Settings = lazy(() => import("./features/settings/pages/Settings"));
const VerifyEmail = lazy(() => import("./features/auth/pages/VerifyEmail"));
const ForgotPassword = lazy(() => import("./features/auth/pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./features/auth/pages/ResetPassword"));


function LegacyAptitudeQuiz() {
  const { id } = useParams();
  return <Navigate to={`/aptitude?quizId=${encodeURIComponent(id)}`} replace />;
}

function LegacyCodingSet() {
  const { batchId } = useParams();
  return <Navigate to={`/coding?batchId=${encodeURIComponent(batchId)}`} replace />;
}

function LegacyTechnicalInterview() {
  const { id } = useParams();
  return <Navigate to={`/interview/technical/${encodeURIComponent(id)}`} replace />;
}

function LegacyHrInterview() {
  const { id } = useParams();
  return <Navigate to={`/interview/hr/${encodeURIComponent(id)}`} replace />;
}

function ProtectedLayout() {
  const { isAuthenticated, loading, signedOut } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
        <CircularProgress aria-label="Checking your session" />
      </Box>
    );
  }

  if (!isAuthenticated) {
    // After a deliberate log out, go home; otherwise ask the user to log in.
    return signedOut ? (
      <Navigate to="/" replace />
    ) : (
      <Navigate to="/login" replace state={{ from: location }} />
    );
  }

  return <MainLayout />;
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <BrowserRouter>
        <Suspense
          fallback={
            <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
              <CircularProgress aria-label="Loading page" />
            </Box>
          }
        >
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/verify-email" element={<VerifyEmail />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="*" element={<NotFound />} />
            </Route>
            <Route element={<ProtectedLayout />}>
              <Route path="/explore" element={<Explore />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/aptitude" element={<Aptitude />} />
              <Route path="/aptitude/history" element={<Navigate to="/aptitude" replace />} />
              <Route path="/aptitude/:id/result" element={<LegacyAptitudeQuiz />} />
              <Route path="/aptitude/:id" element={<LegacyAptitudeQuiz />} />
              <Route path="/coding" element={<Coding />} />
              <Route path="/coding/history/list" element={<Navigate to="/coding/history" replace />} />
              <Route path="/coding/set/:batchId" element={<LegacyCodingSet />} />
              <Route path="/coding/problem/:id" element={<CodingProblem />} />
              <Route path="/coding/:id" element={<CodingProblem />} />
              <Route path="/interview" element={<Interview />} />
              <Route path="/interview/hr" element={<HRInterview />} />
              <Route path="/interview/hr/:id" element={<HRInterview />} />
              <Route path="/hr-interview" element={<Navigate to="/interview/hr" replace />} />
              <Route path="/hr-interview/history" element={<Navigate to="/interview/hr" replace />} />
              <Route path="/hr-interview/:id/result" element={<LegacyHrInterview />} />
              <Route path="/hr-interview/:id" element={<LegacyHrInterview />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/interview/technical" element={<TechSetup />} />
              <Route
                path="/interview/technical/:id"
                element={<TechSetup />}
              />
              <Route path="/interview/history" element={<History />} />
              <Route path="/technical-interview" element={<Navigate to="/interview/technical" replace />} />
              <Route path="/technical-interview/history" element={<Navigate to="/interview/history" replace />} />
              <Route path="/technical-interview/:id/result" element={<LegacyTechnicalInterview />} />
              <Route path="/technical-interview/:id" element={<LegacyTechnicalInterview />} />
              <Route path="/coding/history" element={<CodingHistory />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ThemeProvider>
  );
}
