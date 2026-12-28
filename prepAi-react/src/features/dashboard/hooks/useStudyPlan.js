import { useEffect, useState } from "react";
import { apiGet, apiPost } from "../../../services/api";

// Loads the saved AI study plan and generates a new one on request.
// Same endpoints the dashboard used before the redesign.
export default function useStudyPlan() {
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    apiGet("/study-recommendations")
      .then((response) => {
        if (active) setPlan(response?.studyPlan || null);
      })
      .catch(() => {
        // No saved plan is a normal state, not an error.
        if (active) setPlan(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function generate() {
    try {
      setGenerating(true);
      setError("");
      const response = await apiPost("/study-recommendations/generate", {});
      setPlan(response?.studyPlan || null);
    } catch (err) {
      setError(err?.message || "Unable to generate your study plan.");
    } finally {
      setGenerating(false);
    }
  }

  return { plan, loading, generating, error, generate };
}
