import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Alert, Box, Stack, Typography } from "@mui/material";

import { getServiceStatus, registerUser } from "../services/authService";
import AuthLayout from "../components/AuthLayout";
import { AuthLink, EmailField, NameField, NewPasswordFields, SubmitButton } from "../components/AuthFields";
import { EMAIL_ERROR, isStrongPassword, isValidEmailFormat } from "../components/authValidation";
import { colors } from "../../../theme/tokens";

const NAME_PATTERN = /^[A-Za-z ]+$/;

function validate(form) {
  const errors = {};
  const name = form.name.trim();
  if (name.length < 2 || !NAME_PATTERN.test(name)) errors.name = "Enter your full name, using letters and spaces.";
  if (!isValidEmailFormat(form.email)) errors.email = EMAIL_ERROR;
  if (!isStrongPassword(form.password)) errors.password = "Use at least 8 characters, with a letter and a number.";
  if (form.confirmPassword !== form.password) errors.confirmPassword = "The passwords don't match.";
  else if (!form.confirmPassword) errors.confirmPassword = "Confirm your password.";
  return errors;
}

// Step 1 of signing up. The server emails a code; no account exists yet.
export default function Register() {
  const navigate = useNavigate();
  const { state } = useLocation();

  // "Change email" on the next page comes back here with the details.
  const [form, setForm] = useState(() => ({
    name: state?.name || "",
    email: state?.email || "",
    password: "",
    confirmPassword: "",
  }));
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailReady, setEmailReady] = useState(true);
  const [takenEmail, setTakenEmail] = useState(null);

  useEffect(() => {
    let active = true;
    getServiceStatus()
      .then((data) => active && setEmailReady(data.services?.emailVerification !== false))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleExists = useCallback((key) => setTakenEmail(key), []);
  const taken = takenEmail !== null && takenEmail === form.email.trim().toLowerCase();

  const update = (key) => (value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  };

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    const problems = validate(form);
    setErrors(problems);
    if (Object.keys(problems).length) return;

    setLoading(true);
    try {
      await registerUser({ ...form, name: form.name.trim(), email: form.email.trim() });
      navigate("/verify-email");
    } catch (err) {
      setErrors(err.data?.errors || {});
      setError(err.message || "Sign-up failed. Please try again.");
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Create your account" subtitle="Enter your details, then confirm your email with a code.">
      {!emailReady && (
        <Alert severity="warning" sx={{ mb: 2.5, borderRadius: "14px" }}>
          Sign-up is closed for now: this server can't send verification emails yet. The site admin needs to add the email settings.
        </Alert>
      )}
      {error && (
        <Alert severity="error" sx={{ mb: 2.5, borderRadius: "14px" }}>
          {error}
        </Alert>
      )}

      <Box component="form" onSubmit={handleSubmit} noValidate>
        <Stack spacing={2.25}>
          <NameField value={form.name} onChange={update("name")} error={errors.name} />
          <EmailField value={form.email} onChange={update("email")} error={errors.email} lookup onExists={handleExists} />
          <NewPasswordFields
            password={form.password}
            confirm={form.confirmPassword}
            onPassword={update("password")}
            onConfirm={update("confirmPassword")}
            errors={errors}
          />
          <SubmitButton loading={loading} loadingText="Sending your code..." disabled={taken || !emailReady}>
            Create account
          </SubmitButton>
        </Stack>
      </Box>

      <Typography sx={{ mt: 3, textAlign: "center", color: colors.textSecondary, fontSize: "1.05rem" }}>
        Already have an account? <AuthLink to="/login">Log in</AuthLink>
      </Typography>
    </AuthLayout>
  );
}
