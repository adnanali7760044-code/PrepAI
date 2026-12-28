import { useCallback, useEffect, useState } from "react";
import { apiGet } from "../../../services/api";

// /api/dashboard is used by both the Dashboard page and the top-bar
// notifications. A short-lived shared cache avoids fetching it twice
// when the user lands on the dashboard.
const CACHE_MS = 30 * 1000;
let cached = null; // { at, data }
let inFlight = null;

function fetchDashboard({ force = false } = {}) {
  if (!force && cached && Date.now() - cached.at < CACHE_MS) {
    return Promise.resolve(cached.data);
  }
  if (!force && inFlight) return inFlight;

  inFlight = apiGet("/dashboard")
    .then((data) => {
      cached = { at: Date.now(), data };
      return data;
    })
    .finally(() => {
      inFlight = null;
    });

  return inFlight;
}

export function clearDashboardCache() {
  cached = null;
}

// `enabled: false` skips the request (e.g. when logged out).
// `fresh: true` always asks the server (used by the Dashboard page so a
// quiz finished a moment ago shows up immediately).
export default function useDashboardData({ enabled = true, fresh = false } = {}) {
  const [data, setData] = useState(() =>
    enabled && !fresh && cached ? cached.data : null
  );
  const [loading, setLoading] = useState(enabled && (fresh || !cached));
  const [error, setError] = useState("");

  const load = useCallback(
    (options) => {
      setLoading(true);
      setError("");
      return fetchDashboard(options)
        .then((result) => {
          setData(result);
          return result;
        })
        .catch((err) => {
          setError(err?.message || "Unable to load dashboard data.");
        })
        .finally(() => setLoading(false));
    },
    []
  );

  useEffect(() => {
    if (!enabled) return undefined;
    let active = true;

    fetchDashboard({ force: fresh })
      .then((result) => {
        if (active) setData(result);
      })
      .catch((err) => {
        if (active) setError(err?.message || "Unable to load dashboard data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [enabled, fresh]);

  return {
    data: enabled ? data : null,
    analytics: enabled ? data?.analytics || null : null,
    metrics: enabled ? data?.metrics || null : null,
    activity: enabled ? data?.activity || null : null,
    loading: enabled ? loading : false,
    error: enabled ? error : "",
    reload: () => load({ force: true }),
  };
}
