import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Alert, Box, Button, CircularProgress, Stack, Typography } from "@mui/material";
import MarkEmailReadRoundedIcon from "@mui/icons-material/MarkEmailReadRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";

import { colors } from "../../../theme/tokens";
import { cancelVerification, getVerification, resendVerificationCode, verifyCode } from "../services/authService";
import { useAuth } from "../context/authContext";
import AuthLayout from "../components/AuthLayout";
import CodeInput from "../components/CodeInput";
import CodeTimers from "../components/CodeTimers";
import { AuthLink, SubmitButton } from "../components/AuthFields";
import { EMPTY_CODE } from "../components/authValidation";

const REDIRECT_MS = 4000;
// After these answers the old code can't work any more, so empty the boxes.
const DEAD_CODES = ["CODE_EXPIRED", "TOO_MANY_ATTEMPTS", "CODE_USED"];

function Success({ created, to }) {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
    const timer = setTimeout(() => navigate(to, { replace: true }), REDIRECT_MS);
    return () => clearTimeout(timer);
  }, [navigate, to]);

  return (
    <AuthLayout title="Email verified" subtitle={created ? "Your PrepAI account is ready." : "Your account is active again."}>
      <Stack spacing={3} role="status" sx={{ alignItems: "flex-start" }}>
        <Box
          className="liquid-glass-icon"
          sx={{ width: 84, height: 84, borderRadius: "24px", display: "grid", placeItems: "center" }}
        >
          <MarkEmailReadRoundedIcon sx={{ fontSize: 42, color: colors.success }} />
        </Box>
        <Typography sx={{ fontSize: "1.08rem", lineHeight: 1.6, color: colors.textSecondary }}>
          You're logged in. We'll open your dashboard in a moment.
        </Typography>
        <Button
          className="liquid-glass-button"
          onClick={() => navigate(to, { replace: true })}
          endIcon={<ArrowForwardRoundedIcon />}
          sx={{ px: 3, py: 1.25, fontSize: "1.05rem" }}
        >
          Go to dashboard
        </Button>
      </Stack>
    </AuthLayout>
  );
}

// Step 2 of signing up. The server checks the code and creates the account.
export default function VerifyEmail() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { setCurrentUser } = useAuth();

  const [request, setRequest] = useState(undefined); // undefined: loading, null: nothing waiting
  const [digits, setDigits] = useState(EMPTY_CODE);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(""); // "", "verify", "resend" or "cancel"
  const [done, setDone] = useState(null);

  useEffect(() => {
    let active = true;
    getVerification()
      .then((data) => active && setRequest(data.verification ?? null))
      .catch(() => active && setRequest(null));
    return () => {
      active = false;
    };
  }, []);

  async function handleVerify(event) {
    event.preventDefault();
    setNotice("");
    const code = digits.join("");
    if (code.length !== 6) {
      setError("Enter all 6 digits of the code.");
      return;
    }

    setBusy("verify");
    setError("");
    try {
      const response = await verifyCode(code);
      setCurrentUser(response.user);
      setDone({ created: response.created });
    } catch (err) {
      const reason = err.data?.code;
      setError(err.message || "The code couldn't be checked. Please try again.");
      if (reason === "NO_REQUEST" || reason === "ACCOUNT_EXISTS") setRequest(null);
      if (DEAD_CODES.includes(reason) || reason === "CODE_INCORRECT") setDigits(EMPTY_CODE);
    } finally {
      setBusy("");
    }
  }

  async function handleResend() {
    setBusy("resend");
    setError("");
    setNotice("");
    try {
      const response = await resendVerificationCode();
      setRequest(response.verification);
      setDigits(EMPTY_CODE);
      setNotice(response.message);
    } catch (err) {
      setError(err.message || "The code couldn't be sent. Please try again.");
      if (err.data?.code === "NO_REQUEST") setRequest(null);
    } finally {
      setBusy("");
    }
  }

  async function handleChangeEmail() {
    setBusy("cancel");
    try {
      const response = await cancelVerification();
      navigate(response.details ? "/register" : "/login", { state: response.details || undefined });
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
      setBusy("");
    }
  }

  if (done) return <Success created={done.created} to={state?.returnTo || "/dashboard"} />;

  if (request === undefined) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 12 }}>
        <CircularProgress aria-label="Loading" />
      </Box>
    );
  }

  if (request === null) {
    return (
      <AuthLayout title="Nothing to verify" subtitle="There is no sign-up waiting for a code in this browser.">
        {error && (
          <Alert severity="error" sx={{ mb: 2.5, borderRadius: "14px" }}>
            {error}
          </Alert>
        )}
        <Typography sx={{ fontSize: "1.08rem", lineHeight: 1.7, color: colors.textSecondary }}>
          <AuthLink to="/register">Create an account</AuthLink> or <AuthLink to="/login">log in</AuthLink>. A code only works in
          the browser where you asked for it.
        </Typography>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Verify your email address"
      subtitle={
        <>
          We have sent a 6-digit verification code to your email address,{" "}
          <Box component="strong" sx={{ color: colors.text, overflowWrap: "anywhere" }}>
            {request.email}
          </Box>
          . Enter the code below to {request.existingAccount ? "finish logging in" : "complete your PrepAI registration"}.
        </>
      }
    >
      <Box component="form" onSubmit={handleVerify} noValidate>
        <Stack spacing={2.5}>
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
          <CodeInput digits={digits} onChange={setDigits} error={error} disabled={busy === "verify"} autoFocus />
          <CodeTimers request={request} onResend={handleResend} sending={busy === "resend"} />
          <SubmitButton loading={busy === "verify"} loadingText="Verifying...">
            Verify email
          </SubmitButton>
        </Stack>
      </Box>

      <Stack direction="row" sx={{ mt: 2.5, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}>
        <Typography sx={{ fontSize: "0.98rem", color: colors.textSecondary }}>No email? Check your spam folder.</Typography>
        <Button onClick={handleChangeEmail} disabled={busy !== ""} sx={{ px: 1.5, color: colors.text }}>
          {request.existingAccount ? "Back to login" : "Change email"}
        </Button>
      </Stack>
    </AuthLayout>
  );
}
