
import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  getCurrentUser,
  logoutUser,
  savePreferences,
} from "../services/authService";
import { AuthContext } from "./authContext";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  // True after the user clicks "Log out", so protected pages send them home
  // instead of to the login page (an expired session still goes to /login).
  const [signedOut, setSignedOut] = useState(false);

  const refreshUser = useCallback(async () => {
    setLoading(true);

    try {
      const response = await getCurrentUser();
      setUser(response.user ?? null);
      if (response.user) setSignedOut(false);
    } catch (error) {
      if (error.status !== 401) {
        console.error("Failed to check authentication:", error);
      }

      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    getCurrentUser()
      .then((response) => {
        if (active) setUser(response.user ?? null);
      })
      .catch((error) => {
        if (error.status !== 401) {
          console.error("Failed to check authentication:", error);
        }

        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const logout = useCallback(async () => {
    await logoutUser();
    setSignedOut(true);
    setUser(null);
  }, []);

  // Saves preferences on the account and updates the local copy.
  const updatePreferences = useCallback(async (changes) => {
    const response = await savePreferences(changes);
    setUser((current) => (current ? { ...current, preferences: response.preferences } : current));
    return response.preferences;
  }, []);

  // Lets pages replace the user after login, registration or verification.
  const setCurrentUser = useCallback((nextUser) => {
    setUser(nextUser ?? null);
    if (nextUser) setSignedOut(false);
  }, []);

  // "Reduce motion" preference: one class on <html> that the CSS and the 3D
  // sculpture respect, on top of the operating-system setting.
  const reduceMotion = Boolean(user?.preferences?.reduceMotion);
  useEffect(() => {
    document.documentElement.classList.toggle("prepai-reduce-motion", reduceMotion);
  }, [reduceMotion]);

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    preferences: user?.preferences || null,
    signedOut,
    refreshUser,
    setCurrentUser,
    updatePreferences,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
