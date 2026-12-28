import { useEffect, useRef, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { Box, Button, CircularProgress, IconButton, InputAdornment, Stack, TextField, Typography } from "@mui/material";
import EmailRoundedIcon from "@mui/icons-material/EmailRounded";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import VisibilityOffRoundedIcon from "@mui/icons-material/VisibilityOffRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import RadioButtonUncheckedRoundedIcon from "@mui/icons-material/RadioButtonUncheckedRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";

import { colors } from "../../../theme/tokens";
import { checkEmail } from "../services/authService";
import { EMAIL_ERROR, PASSWORD_RULES, isValidEmailFormat, suggestEmail } from "./authValidation";

const linkSx = { color: colors.text, fontWeight: 700, textDecoration: "underline" };

export function AuthLink({ to, state, children }) {
  return (
    <Box component={RouterLink} to={to} state={state} sx={linkSx}>
      {children}
    </Box>
  );
}

const startIcon = (Icon) => (
  <InputAdornment position="start">
    <Icon sx={{ color: colors.textSecondary }} />
  </InputAdornment>
);

export function NameField({ value, onChange, error }) {
  return (
    <TextField
      fullWidth
      name="name"
      label="Full name"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      autoComplete="name"
      required
      error={Boolean(error)}
      helperText={error}
      slotProps={{ input: { startAdornment: startIcon(PersonRoundedIcon) } }}
    />
  );
}

// Email field with a format check and a "did you mean" hint. With `lookup`
// (sign-up only) it also says when an account already uses the address.
export function EmailField({ value, onChange, error, lookup = false, onExists, autoFocus }) {
  const [touched, setTouched] = useState(false);
  const [found, setFound] = useState({ key: "", checking: false, result: null });
  const lastChecked = useRef("");

  const email = value.trim();
  const key = email.toLowerCase();
  const formatOk = isValidEmailFormat(email);

  useEffect(() => {
    if (!lookup || !formatOk || lastChecked.current === key) return undefined;

    const timer = setTimeout(async () => {
      lastChecked.current = key;
      setFound({ key, checking: true, result: null });
      let result = null;
      try {
        result = await checkEmail(email);
      } catch {
        // A failed lookup must not block signing up; the server checks again.
      }
      setFound({ key, checking: false, result });
      onExists?.(result?.exists ? key : null);
    }, 550);

    return () => clearTimeout(timer);
  }, [lookup, email, key, formatOk, onExists]);

  // Only use a result that belongs to the address typed now.
  const current = formatOk && found.key === key ? found : null;
  const result = current?.result;
  const suggestion = suggestEmail(email);
  const message = error || (touched && email && !formatOk ? EMAIL_ERROR : "");

  return (
    <Box>
      <TextField
        fullWidth
        name="email"
        label="Email address"
        type="email"
        value={value}
        autoFocus={autoFocus}
        onChange={(event) => onChange(event.target.value)}
        onBlur={() => setTouched(true)}
        autoComplete="email"
        required
        placeholder="you@gmail.com"
        error={Boolean(message) || Boolean(result?.exists)}
        helperText={message}
        slotProps={{
          input: {
            startAdornment: startIcon(EmailRoundedIcon),
            endAdornment: current?.checking ? (
              <InputAdornment position="end">
                <CircularProgress size={16} sx={{ color: colors.textSecondary }} />
              </InputAdornment>
            ) : null,
          },
        }}
      />

      {suggestion && (
        <Typography role="status" sx={{ mt: 1, fontSize: "0.95rem", color: colors.warning }}>
          Did you mean{" "}
          <Box
            component="button"
            type="button"
            onClick={() => onChange(suggestion)}
            sx={{ all: "unset", cursor: "pointer", ...linkSx, "&:focus-visible": { outline: "2px solid #211747" } }}
          >
            {suggestion}
          </Box>
          ?
        </Typography>
      )}
      {result?.exists && !error && (
        <Typography role="status" sx={{ mt: 1, fontSize: "0.95rem", color: colors.textSecondary }}>
          An account with this email already exists. <AuthLink to="/login">Log in instead</AuthLink>
        </Typography>
      )}
    </Box>
  );
}

export function PasswordField({ value, onChange, autoComplete, name = "password", label = "Password", error }) {
  const [show, setShow] = useState(false);

  return (
    <TextField
      fullWidth
      name={name}
      label={label}
      type={show ? "text" : "password"}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      autoComplete={autoComplete}
      required
      error={Boolean(error)}
      helperText={error}
      slotProps={{
        input: {
          startAdornment: startIcon(LockRoundedIcon),
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                onClick={() => setShow((current) => !current)}
                edge="end"
                aria-label={`${show ? "Hide" : "Show"} ${label.toLowerCase()}`}
              >
                {show ? <VisibilityOffRoundedIcon /> : <VisibilityRoundedIcon />}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  );
}

// New password + confirmation, with the rules ticked off while typing.
export function NewPasswordFields({ password, confirm, onPassword, onConfirm, errors, label = "Password" }) {
  const mismatch = confirm.length > 0 && confirm.length >= password.length && confirm !== password;

  return (
    <Stack spacing={2}>
      <PasswordField label={label} value={password} onChange={onPassword} autoComplete="new-password" error={errors.password} />
      <Stack direction="row" component="ul" aria-label="Password rules" sx={{ flexWrap: "wrap", columnGap: 2, rowGap: 0.5, m: 0, p: 0, listStyle: "none" }}>
        {PASSWORD_RULES.map((rule) => {
          const met = rule.test(password);
          const Icon = met ? CheckCircleRoundedIcon : RadioButtonUncheckedRoundedIcon;
          return (
            <Stack key={rule.label} component="li" direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
              <Icon titleAccess={met ? "Met" : "Not met yet"} sx={{ fontSize: 16, color: met ? colors.success : colors.textSecondary }} />
              <Typography sx={{ fontSize: "0.92rem", color: met ? colors.text : colors.textSecondary }}>{rule.label}</Typography>
            </Stack>
          );
        })}
      </Stack>
      <PasswordField
        name="confirmPassword"
        label="Confirm password"
        value={confirm}
        onChange={onConfirm}
        autoComplete="new-password"
        error={errors.confirmPassword || (mismatch ? "The passwords don't match." : "")}
      />
    </Stack>
  );
}

export function SubmitButton({ loading, loadingText, disabled, children }) {
  return (
    <Button
      type="submit"
      fullWidth
      size="large"
      className="liquid-glass-button"
      disabled={loading || disabled}
      endIcon={loading ? null : <ArrowForwardRoundedIcon />}
      sx={{ py: 1.4, fontSize: "1.1rem" }}
    >
      {loading ? (
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <CircularProgress size={19} color="inherit" />
          <span>{loadingText}</span>
        </Stack>
      ) : (
        children
      )}
    </Button>
  );
}
