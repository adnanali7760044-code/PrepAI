import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Alert, Box, Stack, Typography } from "@mui/material";

import { requestPasswordReset } from "../services/authService";
import AuthLayout from "../components/AuthLayout";
import { AuthLink, EmailField, SubmitButton } from "../components/AuthFields";
import { EMAIL_ERROR, isValidEmailFormat } from "../components/authValidation";
import { colors } from "../../../theme/tokens";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [email, setEmail] = useState(state?.email || "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!isValidEmailFormat(email)) {
      setError(EMAIL_ERROR);
      return;
    }

    setLoading(true);
    try {
      await requestPasswordReset(email.trim());
      navigate("/reset-password");
    } catch (err) {
      setError(err.message || "The code couldn't be sent. Please try again.");
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Forgot password?" subtitle="Enter your email address and we'll send you a code to choose a new password.">
      {error && (
        <Alert severity="error" sx={{ mb: 2.5, borderRadius: "14px" }}>
          {error}
        </Alert>
      )}
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <Stack spacing={2.5}>
          <EmailField value={email} onChange={setEmail} autoFocus />
          <SubmitButton loading={loading} loadingText="Sending your code...">
            Send reset code
          </SubmitButton>
        </Stack>
      </Box>
      <Typography sx={{ mt: 3, textAlign: "center", color: colors.textSecondary, fontSize: "1.05rem" }}>
        Remembered it? <AuthLink to="/login">Log in</AuthLink>
      </Typography>
    </AuthLayout>
  );
}
