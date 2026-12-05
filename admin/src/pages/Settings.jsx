
import React, { useEffect, useState } from "react";

import {
  User,
  Mail,
  Phone,
  Shield,
  Camera,
  Save,
  RotateCcw,
  Globe,
  CalendarDays,
  Moon,
  Sun,
  CheckCircle2,
  Settings as SettingsIcon,
  UserCircle,
} from "lucide-react";

import {
  getSettings,
  updateSettings,
} from "../services/api";
import { usePreferences } from "../context/PreferencesContext";

// Default Admin Profile
const defaultProfile = {
  name: "Admin User",
  email: "admin@moneytrack.com",
  phone: "+91 98765 43210",
  role: "Super Admin",
  avatar: "",
};

// Default Preferences (only theme, language, and dateFormat)
const defaultPreferences = {
  theme: "Dark",
  language: "English",
  dateFormat: "DD/MM/YYYY",
};

const Settings = () => {
  const { t } = usePreferences();
  const [activeTab, setActiveTab] = useState("profile");

  const [profile, setProfile] = useState(defaultProfile);
  const [preferences, setPreferences] = useState(defaultPreferences);

  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Apply Preferences Globally
  useEffect(() => {
    const cleanPreferences = {
      theme: preferences.theme || "Dark",
      language: preferences.language || "English",
      dateFormat: preferences.dateFormat || "DD/MM/YYYY",
    };

    document.documentElement.setAttribute(
      "data-theme",
      cleanPreferences.theme.toLowerCase()
    );
    document.documentElement.setAttribute(
      "data-admin-theme",
      cleanPreferences.theme.toLowerCase()
    );

    localStorage.setItem(
      "moneytrack_preferences",
      JSON.stringify(cleanPreferences)
    );

    // Notify other components about preference changes
    window.dispatchEvent(
      new CustomEvent("moneytrack-admin-preferences-updated", {
        detail: cleanPreferences,
      })
    );
  }, [preferences]);

  // Fetch Settings from MongoDB
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);

        const response = await getSettings();

        const settings =
          response.settings ||
          response.data ||
          response;

        setProfile({
          ...defaultProfile,
          ...(settings.adminProfile || {}),
        });

        setPreferences({
          theme: settings.preferences?.theme || defaultPreferences.theme,
          language: settings.preferences?.language || defaultPreferences.language,
          dateFormat: settings.preferences?.dateFormat || defaultPreferences.dateFormat,
        });
      } catch (error) {
        console.error("Fetch Settings Error:", error);

        alert(
          error.message ||
            "Unable to load settings from database."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  // Profile Input Change
  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSaved(false);
  };

  // Preference Change
  const handlePreferenceChange = (e) => {
    const { name, value } = e.target;

    setPreferences((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSaved(false);
  };

  // Avatar Upload
  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Image size should be less than 2MB.");
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      setProfile((prev) => ({
        ...prev,
        avatar: reader.result,
      }));

      setSaved(false);
    };

    reader.readAsDataURL(file);
  };

  // Save Settings to MongoDB
  const handleSave = async () => {
    try {
      setSaving(true);

      const settingsData = {
        adminProfile: profile,
        preferences: {
          theme: preferences.theme,
          language: preferences.language,
          dateFormat: preferences.dateFormat,
        },
      };

      const response = await updateSettings(settingsData);

      if (response.success === false) {
        throw new Error(
          response.message || "Settings update failed."
        );
      }

      setSaved(true);

      window.dispatchEvent(
        new CustomEvent("moneytrack-admin-profile-updated", {
          detail: profile,
        })
      );

      alert("Settings saved successfully!");
    } catch (error) {
      console.error("Save Settings Error:", error);

      setSaved(false);

      alert(
        error.message || "Unable to save settings."
      );
    } finally {
      setSaving(false);
    }
  };

  // Reset Settings
  const handleReset = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to reset your settings?"
    );

    if (!confirmed) return;

    try {
      setSaving(true);

      const response = await updateSettings({
        adminProfile: defaultProfile,
        preferences: defaultPreferences,
      });

      if (response.success === false) {
        throw new Error(
          response.message || "Settings reset failed."
        );
      }

      setProfile(defaultProfile);
      setPreferences(defaultPreferences);
      setSaved(true);

      window.dispatchEvent(
        new CustomEvent("moneytrack-admin-profile-updated", {
          detail: defaultProfile,
        })
      );

      alert("Settings reset successfully!");
    } catch (error) {
      console.error("Reset Settings Error:", error);

      alert(
        error.message || "Unable to reset settings."
      );
    } finally {
      setSaving(false);
    }
  };

  // Theme Styles
  const isLight = preferences.theme === "Light";

  const pageStyle = {
    backgroundColor: isLight ? "#f1f5f9" : "#061326",
    color: isLight ? "#0f172a" : "#ffffff",
    minHeight: "100vh",
    transition: "all 0.3s ease",
  };

  const cardStyle = {
    backgroundColor: isLight ? "#ffffff" : "#0c203b",
    borderColor: isLight ? "#e2e8f0" : "#1e293b",
  };

  const inputStyle = {
    backgroundColor: isLight ? "#f8fafc" : "#07182e",
    color: isLight ? "#0f172a" : "#ffffff",
    borderColor: isLight ? "#cbd5e1" : "#334155",
  };

  // Loading Screen
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#061326] text-white">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />

          <p className="text-sm text-slate-400">
            Loading Settings...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen p-4 sm:p-6 lg:p-8"
      style={pageStyle}
    >
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm">
            <SettingsIcon
              size={16}
              style={{ color: "#2563eb" }}
            />

            <span style={{ color: "#2563eb" }}>
              {t("Admin Panel")}
            </span>

            <span className="opacity-50">/</span>
            <span>{t("Settings")}</span>
          </div>

          <h1 className="text-2xl font-bold sm:text-3xl">
            {t("Settings")}
          </h1>

          <p className="mt-2 text-sm opacity-60">
            {t("Manage your admin profile and application preferences.")}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleReset}
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition disabled:opacity-50"
            style={cardStyle}
          >
            <RotateCcw size={16} />
            {t("Reset")}
          </button>

          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-lg transition disabled:opacity-50"
            style={{
              backgroundColor: "#2563eb",
            }}
          >
            <Save size={16} />
            {saving ? t("Saving...") : t("Save Changes")}
          </button>
        </div>
      </div>

      {/* Success Message */}
      {saved && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-500">
          <CheckCircle2 size={18} />
          Settings saved successfully!
        </div>
      )}

      {/* Main Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">

        {/* Sidebar */}
        <div className="lg:col-span-3">
          <div
            className="rounded-2xl border p-3"
            style={cardStyle}
          >
            <button
              onClick={() => setActiveTab("profile")}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-4 text-left transition"
              style={
                activeTab === "profile"
                  ? {
                      backgroundColor: "#2563eb",
                      color: "#ffffff",
                    }
                  : {}
              }
            >
              <UserCircle size={20} />

              <div>
                <p className="text-sm font-semibold">
                  {t("Admin Profile")}
                </p>

                <p className="mt-1 text-xs opacity-70">
                  {t("Personal information")}
                </p>
              </div>
            </button>

            <button
              onClick={() => setActiveTab("preferences")}
              className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-4 text-left transition"
              style={
                activeTab === "preferences"
                  ? {
                      backgroundColor: "#2563eb",
                      color: "#ffffff",
                    }
                  : {}
              }
            >
              <SettingsIcon size={20} />

              <div>
                <p className="text-sm font-semibold">
                  {t("Preferences")}
                </p>

                <p className="mt-1 text-xs opacity-70">
                  {t("Application settings")}
                </p>
              </div>
            </button>
          </div>

          {/* Security Card */}
          <div className="mt-5 rounded-2xl border border-blue-500/20 bg-gradient-to-br from-blue-600/15 to-purple-600/10 p-5">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/20 text-blue-400">
              <Shield size={20} />
            </div>

            <h3 className="font-semibold">
              Admin Security
            </h3>

            <p className="mt-2 text-xs leading-6 opacity-60">
              Your admin account and application preferences
              are managed securely through the backend.
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-9">

          {/* ADMIN PROFILE */}
          {activeTab === "profile" && (
            <div className="space-y-6">

              <div
                className="rounded-2xl border p-5 sm:p-7"
                style={cardStyle}
              >
                <div className="mb-7">
                  <h2 className="text-xl font-bold">
                    Admin Profile
                  </h2>

                  <p className="mt-2 text-sm opacity-60">
                    Update your personal information and profile details.
                  </p>
                </div>

                {/* Avatar */}
                <div className="mb-8 flex flex-col items-center gap-5 border-b pb-8 sm:flex-row">
                  <div className="relative">
                    <div
                      className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 text-3xl font-bold"
                      style={{
                        borderColor: "var(--admin-accent)",
                        backgroundColor: isLight ? "#e2e8f0" : "#183352",
                        color: "var(--admin-accent)",
                      }}
                    >
                      {profile.avatar ? (
                        <img
                          src={profile.avatar}
                          alt="Admin Avatar"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        profile.name?.charAt(0)?.toUpperCase() || "A"
                      )}
                    </div>

                    <label
                      htmlFor="avatarUpload"
                      className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 bg-blue-600 text-white transition hover:bg-blue-500"
                    >
                      <Camera size={14} />
                    </label>

                    <input
                      type="file"
                      id="avatarUpload"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="hidden"
                    />
                  </div>

                  <div className="text-center sm:text-left">
                    <h3 className="text-lg font-semibold">
                      {profile.name}
                    </h3>

                    <p className="mt-1 text-sm opacity-60">
                      {profile.role}
                    </p>

                    <p className="mt-2 text-xs opacity-50">
                      JPG, PNG or WEBP. Maximum 2MB.
                    </p>
                  </div>
                </div>

                {/* Profile Form */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Full Name
                    </label>

                    <div className="relative">
                      <User
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 opacity-50"
                      />

                      <input
                        type="text"
                        name="name"
                        value={profile.name}
                        onChange={handleProfileChange}
                        placeholder="Enter full name"
                        className="w-full rounded-xl border py-3 pl-11 pr-4 text-sm outline-none"
                        style={inputStyle}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Email Address
                    </label>

                    <div className="relative">
                      <Mail
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 opacity-50"
                      />

                      <input
                        type="email"
                        name="email"
                        value={profile.email}
                        onChange={handleProfileChange}
                        placeholder="Enter email"
                        className="w-full rounded-xl border py-3 pl-11 pr-4 text-sm outline-none"
                        style={inputStyle}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Phone Number
                    </label>

                    <div className="relative">
                      <Phone
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 opacity-50"
                      />

                      <input
                        type="tel"
                        name="phone"
                        value={profile.phone}
                        onChange={handleProfileChange}
                        placeholder="Enter phone number"
                        className="w-full rounded-xl border py-3 pl-11 pr-4 text-sm outline-none"
                        style={inputStyle}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Admin Role
                    </label>

                    <div className="relative">
                      <Shield
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 opacity-50"
                      />

                      <input
                        type="text"
                        value={profile.role}
                        readOnly
                        className="w-full cursor-not-allowed rounded-xl border py-3 pl-11 pr-4 text-sm outline-none"
                        style={inputStyle}
                      />
                    </div>
                  </div>

                </div>
              </div>

              {/* Account Information */}
              <div
                className="rounded-2xl border p-5 sm:p-7"
                style={cardStyle}
              >
                <h3 className="mb-5 text-lg font-bold">
                  Account Information
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <div
                    className="rounded-xl border p-4"
                    style={inputStyle}
                  >
                    <div className="mb-2 flex items-center gap-2 opacity-60">
                      <Shield size={16} />
                      <span className="text-xs">Account Type</span>
                    </div>

                    <p className="font-semibold">
                      Administrator
                    </p>
                  </div>

                  <div
                    className="rounded-xl border p-4"
                    style={inputStyle}
                  >
                    <div className="mb-2 flex items-center gap-2 opacity-60">
                      <CheckCircle2 size={16} />
                      <span className="text-xs">Account Status</span>
                    </div>

                    <p className="font-semibold text-green-500">
                      Active
                    </p>
                  </div>

                </div>
              </div>
            </div>
          )}

          {/* APPLICATION PREFERENCES */}
          {activeTab === "preferences" && (
            <div className="space-y-6">

              <div
                className="rounded-2xl border p-5 sm:p-7"
                style={cardStyle}
              >
                <div className="mb-7">
                  <h2 className="text-xl font-bold">
                    {t("Application Preferences")}
                  </h2>

                  <p className="mt-2 text-sm opacity-60">
                    {t("Customize your MoneyTrack application experience.")}
                  </p>
                </div>

                <div className="space-y-7">

                  {/* THEME */}
                  <div className="border-b pb-7">
                    <div className="mb-4 flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                        {isLight ? (
                          <Sun size={19} />
                        ) : (
                          <Moon size={19} />
                        )}
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold">
                          {t("Theme")}
                        </h3>

                        <p className="mt-1 text-xs opacity-50">
                          {t("Choose your preferred appearance.")}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">

                      <button
                        type="button"
                        onClick={() =>
                          handlePreferenceChange({
                            target: {
                              name: "theme",
                              value: "Dark",
                            },
                          })
                        }
                        className="flex items-center gap-3 rounded-xl border-2 p-4 transition"
                        style={{
                          borderColor:
                            preferences.theme === "Dark"
                              ? "#2563eb"
                              : isLight
                                ? "#cbd5e1"
                                : "#334155",
                          backgroundColor: "#071426",
                          color: "#ffffff",
                        }}
                      >
                        <Moon size={20} />

                        <div className="text-left">
                          <p className="text-sm font-semibold">
                            {t("Dark Mode")}
                          </p>
                          <p className="text-xs opacity-60">
                            {t("Dark appearance")}
                          </p>
                        </div>

                        {preferences.theme === "Dark" && (
                          <CheckCircle2
                            size={18}
                            className="ml-auto"
                          />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handlePreferenceChange({
                            target: {
                              name: "theme",
                              value: "Light",
                            },
                          })
                        }
                        className="flex items-center gap-3 rounded-xl border-2 p-4 transition"
                        style={{
                          borderColor:
                            preferences.theme === "Light"
                              ? "#2563eb"
                              : isLight
                                ? "#cbd5e1"
                                : "#334155",
                          backgroundColor: "#f1f5f9",
                          color: "#0f172a",
                        }}
                      >
                        <Sun size={20} />

                        <div className="text-left">
                          <p className="text-sm font-semibold">
                            {t("Light Mode")}
                          </p>
                          <p className="text-xs opacity-60">
                            {t("Light appearance")}
                          </p>
                        </div>

                        {preferences.theme === "Light" && (
                          <CheckCircle2
                            size={18}
                            className="ml-auto"
                          />
                        )}
                      </button>

                    </div>
                  </div>

                  {/* LANGUAGE */}
                  <div className="flex flex-col justify-between gap-3 border-b pb-7 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                        <Globe size={19} />
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold">
                          {t("Language")}
                        </h3>

                        <p className="mt-1 text-xs opacity-50">
                          {t("Choose your preferred language.")}
                        </p>
                      </div>
                    </div>

                    <select
                      name="language"
                      value={preferences.language}
                      onChange={handlePreferenceChange}
                      className="rounded-xl border px-4 py-3 text-sm outline-none"
                      style={inputStyle}
                    >
                      <option value="English">English</option>
                      <option value="Gujarati">Gujarati</option>
                      <option value="Hindi">Hindi</option>
                    </select>
                  </div>

                  {/* DATE FORMAT */}
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400">
                        <CalendarDays size={19} />
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold">
                          {t("Date Format")}
                        </h3>

                        <p className="mt-1 text-xs opacity-50">
                          {t("Choose how dates are displayed.")}
                        </p>
                      </div>
                    </div>

                    <select
                      name="dateFormat"
                      value={preferences.dateFormat}
                      onChange={handlePreferenceChange}
                      className="rounded-xl border px-4 py-3 text-sm outline-none"
                      style={inputStyle}
                    >
                      <option value="DD/MM/YYYY">
                        DD/MM/YYYY
                      </option>

                      <option value="MM/DD/YYYY">
                        MM/DD/YYYY
                      </option>

                      <option value="YYYY-MM-DD">
                        YYYY-MM-DD
                      </option>
                    </select>
                  </div>

                </div>
              </div>

              {/* PREFERENCES SUMMARY */}
              <div
                className="rounded-2xl border p-5 sm:p-7"
                style={cardStyle}
              >
                <h3 className="mb-5 text-lg font-bold">
                  {t("Preferences Summary")}
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                  <div
                    className="rounded-xl border p-4"
                    style={inputStyle}
                  >
                    <p className="text-xs opacity-50">
                      {t("Theme")}
                    </p>

                    <p className="mt-2 font-semibold">
                      {preferences.theme === "Light" ? t("Light Mode") : t("Dark Mode")}
                    </p>
                  </div>

                  <div
                    className="rounded-xl border p-4"
                    style={inputStyle}
                  >
                    <p className="text-xs opacity-50">
                      {t("Language")}
                    </p>

                    <p className="mt-2 font-semibold">
                      {preferences.language}
                    </p>
                  </div>

                  <div
                    className="rounded-xl border p-4"
                    style={inputStyle}
                  >
                    <p className="text-xs opacity-50">
                      {t("Date Format")}
                    </p>

                    <p className="mt-2 font-semibold">
                      {preferences.dateFormat}
                    </p>
                  </div>

                </div>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Settings;
