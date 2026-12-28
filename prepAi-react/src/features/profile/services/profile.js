
import { useEffect, useState } from "react";
import { apiGet, apiPost } from "../../../services/api";

export function getProfile() {
  return apiGet("/profile");
}

export function updateProfile(profileData) {
  return apiPost("/profile", profileData);
}

const emptyProfile = {
  name: "",
  email: "",
  college: "",
  branch: "",
  semester: "",
  targetRole: "",
  skills: "",
};

export default function useProfile() {
  const [profile, setProfile] = useState(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await getProfile();
        const user = response.user;

        setProfile({
          name: user.name || "",
          email: user.email || "",
          college: user.college || "",
          branch: user.branch || "",
          semester: user.semester || "",
          targetRole: user.targetRole || "",
          skills: Array.isArray(user.skills)
            ? user.skills.join(", ")
            : "",
        });
      } catch (err) {
        setError(err.message || "Unable to load your profile.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setProfile((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (
      !profile.name.trim() ||
      !profile.college.trim() ||
      !profile.branch ||
      !profile.semester ||
      !profile.targetRole.trim() ||
      !profile.skills.trim()
    ) {
      setError("Please complete all profile fields.");
      return;
    }

    setSaving(true);

    try {
      const response = await updateProfile({
        ...profile,
        semester: Number(profile.semester),
        skills: profile.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
      });

      if (response.user) {
        setProfile((current) => ({
          ...current,
          name: response.user.name || current.name,
          email: response.user.email || current.email,
        }));
      }

      setSuccess(
        response.message || "Your profile has been updated successfully."
      );
    } catch (err) {
      setError(err.message || "Unable to save your profile.");
    } finally {
      setSaving(false);
    }
  }

  return {
    profile,
    loading,
    saving,
    error,
    success,
    setError,
    setSuccess,
    handleChange,
    handleSubmit,
  };
}
