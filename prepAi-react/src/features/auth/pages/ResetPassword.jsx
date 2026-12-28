import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, Box, CircularProgress, Stack, Typography } from "@mui/material";

import { getPasswordReset, resendResetCode, resetPassword, verifyResetCode } from "../services/authService";
import { useAuth } from "../context/authContext";
import AuthLayout from "../components/AuthLayout";
import CodeInput from "../components/CodeInput";
import CodeTimers from "../components/CodeTimers";
import { AuthLink, NewPasswordFields, SubmitButton } from "../components/AuthFields";
import { EMPTY_CODE, isStrongPassword } from "../components/authValidation";
import { colors } from "../../../theme/tokens";

// Two steps. 1: the server checks the emailed code. 2: choose the password.
export default function ResetPassword() {
  const navigate = useNavigate();
  const { setCurrentUser } = useAuth();

  const [request, setRequest] = useState(undefined); // undefined: loading, null: nothing waiting
  const [digits, setDigits] = useState(EMPTY_CODE);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(""); // "", "verify", "save" or "resend"

  useEffect(() => {
    let active = true;
    getPasswordReset()
      .then((data) => active && setRequest(data.reset ?? null))
      .catch(() => active && setRequest(null));
    return () => {
      active = false;
    };
  }, []);

  async function handleVerify(event) {
    event.preventDefault();
    setNotice("");
    setError("");
    const code = digits.join("");
    if (code.length !== 6) {
      setError("Enter all 6 digits of the code.");
      return;
    }

    setBusy("verify");
    try {
      const response = await verifyResetCode(code);
      setRequest(response.reset);
    } catch (err) {
      setError(err.message || "The code couldn't be checked. Please try again.");
      if (err.data?.code === "NO_REQUEST") setRequest(null);
      else setDigits(EMPTY_CODE);
    } finally {
      setBusy("");
    }
  }

  async function handleSave(event) {
    event.preventDefault();
    setError("");
    const problems = {};
    if (!isStrongPassword(password)) problems.password = "Use at least 8 characters, with a letter and a number.";
    if (!confirm || confirm !== password) problems.confirmPassword = confirm ? "The passwords don't match." : "Confirm your password.";
    setErrors(problems);
    if (Object.keys(problems).length) return;

    setBusy("save");
    try {
      const response = await resetPassword({ password, confirmPassword: confirm });
      // Changing the password ends every session, this one included.
      setCurrentUser(null);
      navigate("/login", { replace: true, state: { notice: response.message } });
    } catch (err) {
      setErrors(err.data?.errors || {});
      setError(err.message || "The password couldn't be changed. Please try again.");
      if (err.data?.code === "NO_REQUEST") setRequest(null);
      setBusy("");
    }
  }

  async function handleResend() {
    setBusy("resend");
    setError("");
    setNotice("");
    try {
      const response = await resendResetCode();
      setRequest(response.reset);
      setDigits(EMPTY_CODE);
      setNotice(response.message);
    } catch (err) {
      setError(err.message || "The code couldn't be sent. Please try again.");
      if (err.data?.code === "NO_REQUEST") setRequest(null);
    } finally {
      setBusy("");
    }
  }

  if (request === undefined) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 12 }}>
        <CircularProgress aria-label="Loading" />
      </Box>
    );
  }

  if (request === null) {
    return (
      <AuthLayout title="Start again" subtitle="There is no password reset waiting in this browser.">
        {error && (
          <Alert severity="error" sx={{ mb: 2.5, borderRadius: "14px" }}>
            {error}
          </Alert>
        )}
        <Typography sx={{ fontSize: "1.08rem", lineHeight: 1.7, color: colors.textSecondary }}>
          <AuthLink to="/forgot-password">Ask for a new code</AuthLink> or <AuthLink to="/login">log in</AuthLink>.
        </Typography>
      </AuthLayout>
    );
  }

  const messages = (
    <>
      {error && (
        <Alert severity="error" sx={{ borderRadius: "14px" }}>
          {error}
        </Alert>
      )}
      {notice && !error && (
        <Alert severity="success" sx={{ borderRadius: "14px" }}>
          {notice}
        </Alert>
      )}
    </>
  );

  if (request.verified) {
    return (
      <AuthLayout title="Choose a new password" subtitle="Your code is confirmed. You have 10 minutes to save a new password.">
        <Box component="form" onSubmit={handleSave} noValidate>
          <Stack spacing={2.5}>
            {messages}
            <NewPasswordFields
              label="New password"
              password={password}
              confirm={confirm}
              onPassword={setPassword}
              onConfirm={setConfirm}
              errors={errors}
            />
            <SubmitButton loading={busy === "save"} loadingText="Saving...">
              Change password
            </SubmitButton>
          </Stack>
        </Box>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle={
        <>
          If a PrepAI account uses{" "}
          <Box component="strong" sx={{ color: colors.text, overflowWrap: "anywhere" }}>
            {request.email}
          </Box>
          , we sent it a 6-digit code. Enter it below.
        </>
      }
    >
      <Box component="form" onSubmit={handleVerify} noValidate>
        <Stack spacing={2.5}>
          {messages}
          <CodeInput digits={digits} onChange={setDigits} error={error} disabled={busy === "verify"} autoFocus />
          <CodeTimers request={request} onResend={handleResend} sending={busy === "resend"} />
          <SubmitButton loading={busy === "verify"} loadingText="Checking...">
            Verify code
          </SubmitButton>
        </Stack>
      </Box>
      <Typography sx={{ mt: 3, fontSize: "1rem", lineHeight: 1.6, color: colors.textSecondary }}>
        No email? Check your spam folder, then <AuthLink to="/forgot-password">check the address</AuthLink>. If you never signed
        up with it, <AuthLink to="/register">create an account</AuthLink>.
      </Typography>
    </AuthLayout>
  );
}
