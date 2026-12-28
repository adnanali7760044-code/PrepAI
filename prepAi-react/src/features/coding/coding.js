import { useState, useEffect } from "react";
import { apiGet, apiPost } from "../../services/api";

export const codingService = {
  generateProblems: (data) =>
    apiPost("/coding/generate", data),

  getProblemSet: (batchId) =>
    apiGet(`/coding/set/${encodeURIComponent(batchId)}`),

  getProblem: (id) =>
    apiGet(`/coding/${encodeURIComponent(id)}`),

  getHistory: () =>
    apiGet("/coding/history"),

  submitCode: (id, data) =>
    apiPost(`/coding/${encodeURIComponent(id)}/submit`, data),

  revealSolution: (id) =>
    apiPost(`/coding/${encodeURIComponent(id)}/solution`, {}),

  deleteProblem: (id) =>
    apiPost(`/coding/${encodeURIComponent(id)}/delete`, {}),

  // Run code once with custom input (sandboxed on the server via Judge0).
  runCode: (data) =>
    apiPost("/coding/run", data),

  // Which coding features the server has (AI generation, code execution).
  getCapabilities: () =>
    apiGet("/coding/capabilities"),

  deleteAttempt: (attemptId) =>
    apiPost(
      `/coding/attempts/${encodeURIComponent(attemptId)}/delete`,
      {}
    ),
};

const initialForm = {
  topic: "Arrays",
  difficulty: "Easy",
  language: "Python",
  numberOfProblems: 3,
  category: "Placement interview",
  mode: "practice",
  timeLimit: 0,
};

export function useCodingPractice(initialBatchId = "", defaults = {}) {
  const [form, setForm] = useState(() => ({ ...initialForm, ...defaults }));
  const [notices, setNotices] = useState([]);
  const [problems, setProblems] = useState([]);
  const [batchId, setBatchId] = useState("");
  const [loading, setLoading] = useState(Boolean(initialBatchId));
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]:
        name === "numberOfProblems" || name === "timeLimit" ? Number(value) : value,
    }));
  }

  // For dropdowns that give the value directly.
  function setField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleGenerate(event) {
    event.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");
    setProblems([]);
    setBatchId("");
    setNotices([]);

    try {
      const data = await codingService.generateProblems(form);
      setNotices(data.notices || []);
      const generatedProblems = data.problems || [];

      if (generatedProblems.length === 0) {
        setError("The server did not return any coding problems.");
        return;
      }

      setProblems(generatedProblems);
      setBatchId(data.batchId || "");
      setSuccess(data.message || "Problems generated successfully.");
    } catch (err) {
      setError(err.message || "Unable to generate coding problems.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    if (!initialBatchId) return undefined;

    codingService
      .getProblemSet(initialBatchId)
      .then((data) => {
        if (!active) return;
        setError("");
        setProblems(data.problems || []);
        setBatchId(data.batchId || initialBatchId);
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Unable to load the coding problem set.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialBatchId]);

  return {
    form,
    problems,
    batchId,
    loading,
    error,
    success,
    notices,
    handleChange,
    setField,
    handleGenerate,
  };
}

export function useCodingHistory() {
  const [problems, setProblems] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleDeleteAttempt(attemptId) {
    if (!window.confirm("Delete this saved coding attempt?")) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await codingService.deleteAttempt(attemptId);

      setAttempts((current) =>
        current.filter((attempt) => attempt._id !== attemptId)
      );

      setSuccess("Coding attempt deleted successfully.");
    } catch (err) {
      setError(err.message || "Unable to delete the attempt.");
    }
  }

  async function handleDeleteProblem(problemId) {
    if (
      !window.confirm(
        "Delete this generated coding question? Its saved attempts will also be removed."
      )
    ) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await codingService.deleteProblem(problemId);
      await loadHistory();
      setSuccess("Coding question deleted successfully.");
    } catch (err) {
      setError(err.message || "Unable to delete the question set.");
    }
  }

  async function loadHistory() {
    setLoading(true);
    setError("");

    try {
      const data = await codingService.getHistory();
      setProblems(data.problems || []);
      setAttempts(data.attempts || []);
    } catch (err) {
      setError(err.message || "Unable to load coding history.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    codingService
      .getHistory()
      .then((data) => {
        if (!active) return;
        setProblems(data.problems || []);
        setAttempts(data.attempts || []);
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Unable to load coding history.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);
  return {
    problems,
    attempts,
    loading,
    error,
    success,
    loadHistory,
    handleDeleteAttempt,
    handleDeleteProblem,
  };
}
