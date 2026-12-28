import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Alert, Box, Stack, Typography } from "@mui/material";

import { loginUser } from "../services/authService";
import { useAuth } from "../context/authContext";
import AuthLayout from "../components/AuthLayout";
import { AuthLink, EmailField, PasswordField, SubmitButton } from "../components/AuthFields";
import { EMAIL_ERROR, isValidEmailFormat } from "../components/authValidation";
import { colors } from "../../../theme/tokens";

export default function Login() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { setCurrentUser } = useAuth();

  const [email, setEmail] = useState(state?.email || "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const returnTo = state?.from?.pathname || "/dashboard";

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!isValidEmailFormat(email)) {
      setError(EMAIL_ERROR);
      return;
    }
    if (!password) {
      setError("Enter your password.");
      return;
    }

    setLoading(true);
    try {
      const response = await loginUser({ email: email.trim(), password });
      setCurrentUser(response.user);
      navigate(returnTo, { replace: true });
    } catch (err) {
      // The password was right, but this older account never verified its email.
      if (err.data?.code === "EMAIL_NOT_VERIFIED") {
        navigate("/verify-email", { state: { returnTo } });
        return;
      }
      setError(err.message || "Login failed. Please try again.");
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to continue preparing for your placements.">
      {state?.notice && !error && (
        <Alert severity="success" sx={{ mb: 2.5, borderRadius: "14px" }}>
          {state.notice}
        </Alert>
      )}
      {error && (
        <Alert severity="error" sx={{ mb: 2.5, borderRadius: "14px" }}>
          {error}
        </Alert>
      )}

      <Box component="form" onSubmit={handleSubmit} noValidate>
        <Stack spacing={2.25}>
          <EmailField value={email} onChange={setEmail} />
          <PasswordField value={password} onChange={setPassword} autoComplete="current-password" />
          <Typography sx={{ textAlign: "right", fontSize: "1rem" }}>
            <AuthLink to="/forgot-password" state={{ email }}>
              Forgot password?
            </AuthLink>
          </Typography>
          <SubmitButton loading={loading} loadingText="Logging in...">
            Log in
          </SubmitButton>
        </Stack>
      </Box>

      <Typography sx={{ mt: 3, textAlign: "center", color: colors.textSecondary, fontSize: "1.05rem" }}>
        New to PrepAI? <AuthLink to="/register">Create an account</AuthLink>
      </Typography>
    </AuthLayout>
  );
}
