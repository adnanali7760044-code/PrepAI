import { apiDelete, apiGet, apiPost, apiPut } from "../../../services/api";

export function getCurrentUser() {
  return apiGet("/auth/me");
}

export function loginUser(credentials) {
  return apiPost("/auth/login", credentials);
}

export function logoutUser() {
  return apiPost("/auth/logout", {});
}

// ---- Sign up: registerUser only sends a code. verifyCode creates the account.
export function checkEmail(email) {
  return apiPost("/auth/check-email", { email });
}

export function registerUser(details) {
  return apiPost("/auth/register", details);
}

export function getVerification() {
  return apiGet("/auth/verification");
}

export function verifyCode(code) {
  return apiPost("/auth/verification/verify", { code });
}

export function resendVerificationCode() {
  return apiPost("/auth/verification/resend", {});
}

export function cancelVerification() {
  return apiDelete("/auth/verification");
}

// ---- Forgot password
export function requestPasswordReset(email) {
  return apiPost("/auth/forgot-password", { email });
}

export function getPasswordReset() {
  return apiGet("/auth/password-reset");
}

export function resendResetCode() {
  return apiPost("/auth/password-reset/resend", {});
}

export function verifyResetCode(code) {
  return apiPost("/auth/password-reset/verify", { code });
}

export function resetPassword(details) {
  return apiPost("/auth/reset-password", details);
}

// ---- Preferences and server status
export function savePreferences(preferences) {
  return apiPut("/preferences", { preferences });
}

export function getPracticeOptions() {
  return apiGet("/options");
}

// Which optional services are configured (AI, email, code execution).
export function getServiceStatus() {
  return apiGet("/status");
}
