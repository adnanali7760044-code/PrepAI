import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  MenuItem,
  Paper,
  Stack,
  TextField,
} from "@mui/material";

import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import useProfile from "../services/profile";
import { Link as RouterLink } from "react-router-dom";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import ModuleHeader from "../../../components/ui/ModuleHeader";
import { modules } from "../../../components/layout/navConfig";
import { useAuth } from "../../auth/context/authContext";


export default function Profile() {
  const { user } = useAuth();
  const {
    profile,
    loading,
    saving,
    error,
    success,
    setError,
    setSuccess,
    handleChange,
    handleSubmit,
  } = useProfile();

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2, md: 4 } }}>
      {success && (
        <Alert
          severity="success"
          onClose={() => setSuccess("")}
          sx={{ mb: 3, borderRadius: 2 }}
        >
          {success}
        </Alert>
      )}

      <ModuleHeader
        module={modules.profile}
        eyebrow="Your PrepAI account"
        title="My Profile"
        description="Manage your academic details, skills and placement goal."
        facts={[
          profile.email || null,
          user?.emailVerified ? "Email verified" : "Email not verified",
        ].filter(Boolean)}
        actions={
          <Button
            component={RouterLink}
            to="/settings"
            className="liquid-glass-button-secondary"
            startIcon={<SettingsRoundedIcon />}
            sx={{ px: 2.25 }}
          >
            Learning settings
          </Button>
        }
      />

      {error && (
        <Alert
          severity="error"
          onClose={() => setError("")}
          sx={{ mb: 3 }}
        >
          {error}
        </Alert>
      )}

      <Paper className="liquid-glass liquid-glass-panel"
        component="form"
        onSubmit={handleSubmit}
        elevation={0}
        sx={{
          p: { xs: 2, sm: 4 },
          border: 1,
          borderColor: "divider",
          borderRadius: 4,
          boxShadow: "0 14px 40px rgba(44,30,120,0.081)",
        }}
      >
        <Stack spacing={3}>
          <Chip
            label="Personal information"
            color="primary"
            variant="outlined"
            sx={{ alignSelf: "flex-start", fontWeight: 600 }}
          />

          <TextField
            label="Full Name"
            name="name"
            value={profile.name}
            onChange={handleChange}
            required
            fullWidth
          />

          <TextField
            label="Email Address"
            name="email"
            value={profile.email}
            disabled
            fullWidth
            helperText="Your registered email address cannot be changed here."
          />

          <Chip
            label="Academic details"
            color="primary"
            variant="outlined"
            sx={{ alignSelf: "flex-start", fontWeight: 600, mt: 1 }}
          />

          <TextField
            label="College"
            name="college"
            value={profile.college}
            onChange={handleChange}
            required
            fullWidth
          />

          <TextField
            select
            label="Branch"
            name="branch"
            value={profile.branch}
            onChange={handleChange}
            required
            fullWidth
          >
            {[
              "CSE",
              "ISE",
              "ECE",
              "EEE",
              "Mechanical",
              "Civil",
              "Other",
            ].map((branch) => (
              <MenuItem key={branch} value={branch}>
                {branch}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Semester"
            name="semester"
            value={profile.semester}
            onChange={handleChange}
            required
            fullWidth
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((semester) => (
              <MenuItem key={semester} value={semester}>
                Semester {semester}
              </MenuItem>
            ))}
          </TextField>

          <Chip
            label="Placement preparation"
            color="primary"
            variant="outlined"
            sx={{ alignSelf: "flex-start", fontWeight: 600, mt: 1 }}
          />

          <TextField
            label="Target Job Role"
            name="targetRole"
            value={profile.targetRole}
            onChange={handleChange}
            placeholder="e.g. Software Engineer"
            required
            fullWidth
          />

          <TextField
            label="Skills"
            name="skills"
            value={profile.skills}
            onChange={handleChange}
            placeholder="C++, JavaScript, React"
            helperText="Separate skills with commas."
            required
            fullWidth
          />

          <Box>
            <Button
              type="submit"
              variant="contained"
              startIcon={
                saving ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <SaveRoundedIcon />
                )
              }
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Profile"}
            </Button>
          </Box>
        </Stack>
      </Paper>
    </Container>
  );
}
