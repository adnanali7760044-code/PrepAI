import { apiGet, apiPost } from "../../services/api";

export async function loadHRInterviewHistory() {
  const response = await apiGet("/hr-interview/history");
  return response.interviews ?? [];
}

export async function createHRInterview(details) {
  const response = await apiPost("/hr-interview/generate", details);

  if (!response.interviewId) {
    throw new Error("The server did not return an HR interview ID.");
  }

  return response;
}

export async function loadHRInterview(id) {
  const response = await apiGet(
    `/hr-interview/${encodeURIComponent(id)}`
  );

  if (!response.interview?.questions) {
    throw new Error("HR interview questions were not found.");
  }

  return response.interview;
}

// Practice mode: points, structure and a sample answer for one question.
export function getHRHint(id, index) {
  return apiPost(`/hr-interview/${encodeURIComponent(id)}/hint`, { index });
}

export async function submitHRInterview(id, answers) {
  const response = await apiPost(
    `/hr-interview/${encodeURIComponent(id)}/submit`,
    { answers }
  );

  if (!response.interview?.questions) {
    throw new Error("The server did not return the evaluated answers.");
  }

  return response.interview;
}

// Ask the AI to mark answers that only got the basic check.
export async function retryHRFeedback(id) {
  return (await apiPost(`/hr-interview/${encodeURIComponent(id)}/feedback`)).interview;
}
