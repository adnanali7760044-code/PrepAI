
import { apiGet, apiPost, apiDelete } from "../../services/api";

// Generate an interview
export function genTechInterview(details) {
  return apiPost("/technical-interview/generate", details);
}

// Generate an interview and return its ID
export async function startInterview(details) {
  const result = await genTechInterview(details);
  const id = result?.interviewId || result?.interview?._id;

  if (!id) {
    throw new Error("Interview was created, but its ID was not returned.");
  }

  return id;
}

// Load an interview by ID
export async function loadInterview(id) {
  const response = await apiGet(
    `/technical-interview/${encodeURIComponent(id)}`
  );

  const result = response?.data ?? response;

  if (result?.success === false) {
    throw new Error(result.message || "Could not load the interview.");
  }

  const interview = result?.interview ?? result;

  if (!Array.isArray(interview?.questions)) {
    throw new Error("Interview questions were not found.");
  }

  return interview;
}

// Load an interview's evaluation
export async function getTechnicalInterviewResult(id) {
  const response = await apiGet(
    `/technical-interview/${encodeURIComponent(id)}/result`
  );

  const result = response?.data ?? response;

  if (result?.success === false) {
    throw new Error(result.message || "Could not load interview results.");
  }

  return result;
}

// Submit answers and retrieve evaluation
export async function submitInterview(id, answers) {
  await apiPost(
    `/technical-interview/${encodeURIComponent(id)}/submit`,
    { answers }
  );

  const result = await getTechnicalInterviewResult(id);
  const interview = result?.interview ?? result;

  if (!Array.isArray(interview?.questions)) {
    throw new Error("The evaluation response did not contain the questions.");
  }

  return interview;
}

// Practice mode: the key points a good answer should cover.
export function getTechnicalHint(id, index) {
  return apiPost(`/technical-interview/${encodeURIComponent(id)}/hint`, { index });
}

// Practice mode: check one multiple-choice answer. It is then locked.
export function checkTechnicalAnswer(id, index, answer) {
  return apiPost(`/technical-interview/${encodeURIComponent(id)}/check`, { index, answer });
}

// Ask the AI to mark answers that only got the basic check.
export async function retryTechnicalFeedback(id) {
  return (await apiPost(`/technical-interview/${encodeURIComponent(id)}/feedback`)).interview;
}

// Backward-compatible function names
export function getTechnicalInterview(id) {
  return loadInterview(id);
}

export function submitTechnicalInterview(id, answers) {
  return apiPost(
    `/technical-interview/${encodeURIComponent(id)}/submit`,
    { answers }
  );
}

// Load interview history
export async function loadHistory() {
  const response = await apiGet("/technical-interview/history");
  const result = response?.data ?? response;

  if (result?.success === false) {
    throw new Error(
      result.message || "Could not load interview history."
    );
  }

  return result?.interviews ?? [];
}

// Delete an interview
export async function handleDelete(id) {
  const response = await apiDelete(
    `/technical-interview/${encodeURIComponent(id)}`
  );

  const result = response?.data ?? response;

  if (result?.success === false) {
    throw new Error(result.message || "Could not delete the interview.");
  }

  return result;
}
