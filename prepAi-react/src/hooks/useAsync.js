
import { useCallback, useState } from "react";
import handleApiError from "../utils/handleApiError";

export default function useAsync(asyncFunction) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const execute = useCallback(
    async (...args) => {
      setLoading(true);
      setError("");

      try {
        const result = await asyncFunction(...args);
        setData(result);
        return result;
      } catch (err) {
        setError(handleApiError(err));
        return null;
      } finally {
        setLoading(false);
      }
    },
    [asyncFunction]
  );

  return {
    data,
    loading,
    error,
    execute,
    setError,
  };
}
