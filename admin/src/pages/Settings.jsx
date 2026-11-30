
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
  IndianRupee,
  CalendarDays,
  PanelLeft,
  Sparkles,
  CheckCircle2,
  Settings as SettingsIcon,
  UserCircle,
  SlidersHorizontal,
} from "lucide-react";

import {
  getSettings,
  updateSettings,
} from "../services/api";

// Default Admin Profile
const defaultProfile = {
  name: "Admin User",
  email: "admin@moneytrack.com",
  phone: "+91 98765 43210",
  role: "Super Admin",
  avatar: "",
};

// Default Preferences
const defaultPreferences = {
  language: "English",
  currency: "INR",
  dateFormat: "DD/MM/YYYY",
  compactSidebar: false,
  animations: true,
};

const Settings = () => {
  const [activeTab, setActiveTab] = useState("profile");

  const [profile, setProfile] = useState(defaultProfile);
  const [preferences, setPreferences] = useState(defaultPreferences);

  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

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
          ...defaultPreferences,
          ...(settings.preferences || {}),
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

  // Preferences Change
  const handlePreferenceChange = (e) => {
    const { name, value } = e.target;

    setPreferences((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSaved(false);
  };

  // Toggle Preferences
  const handleToggle = (name) => {
    setPreferences((prev) => ({
      ...prev,
      [name]: !prev[name],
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
        preferences,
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

  // Reset Settings in MongoDB
  const handleReset = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to reset your settings?"
    );

    if (!confirmed) return;

    try {
      setSaving(true);

      const defaultSettings = {
        adminProfile: defaultProfile,
        preferences: defaultPreferences,
      };

      const response = await updateSettings(defaultSettings);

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
    <div className="min-h-screen bg-[#061326] p-4 text-white sm:p-6 lg:p-8">

      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-blue-400">
            <SettingsIcon size={16} />
            <span>Admin Panel</span>
            <span className="text-slate-600">/</span>
            <span>Settings</span>
          </div>

          <h1 className="text-2xl font-bold sm:text-3xl">
            Settings
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Manage your admin profile and application preferences.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleReset}
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-[#10243d] px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-[#183352] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw size={16} />
            Reset
          </button>

          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save size={16} />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      {/* Success Message */}
      {saved && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
          <CheckCircle2 size={18} />
          Settings saved successfully!
        </div>
      )}

      {/* Main Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">

        {/* Sidebar */}
        <div className="lg:col-span-3">
          <div className="rounded-2xl border border-slate-800 bg-[#0c203b] p-3">

            <button
              onClick={() => setActiveTab("profile")}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-4 text-left transition ${
                activeTab === "profile"
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                  : "text-slate-400 hover:bg-[#183352] hover:text-white"
              }`}
            >
              <UserCircle size={20} />
              <div>
                <p className="text-sm font-semibold">
                  Admin Profile
                </p>
                <p className="mt-1 text-xs opacity-70">
                  Personal information
                </p>
              </div>
            </button>

            <button
              onClick={() => setActiveTab("preferences")}
              className={`mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-4 text-left transition ${
                activeTab === "preferences"
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                  : "text-slate-400 hover:bg-[#183352] hover:text-white"
              }`}
            >
              <SlidersHorizontal size={20} />
              <div>
                <p className="text-sm font-semibold">
                  Preferences
                </p>
                <p className="mt-1 text-xs opacity-70">
                  Application settings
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

            <p className="mt-2 text-xs leading-6 text-slate-400">
              Your admin account and application preferences are managed securely through the backend.
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-9">

          {/* Admin Profile */}
          {activeTab === "profile" && (
            <div className="space-y-6">

              <div className="rounded-2xl border border-slate-800 bg-[#0c203b] p-5 sm:p-7">

                <div className="mb-7">
                  <h2 className="text-xl font-bold">
                    Admin Profile
                  </h2>

                  <p className="mt-2 text-sm text-slate-400">
                    Update your personal information and profile details.
                  </p>
                </div>

                {/* Avatar */}
                <div className="mb-8 flex flex-col items-center gap-5 border-b border-slate-800 pb-8 sm:flex-row">

                  <div className="relative">
                    <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-blue-500/30 bg-[#183352] text-3xl font-bold text-blue-400">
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
                      className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-[#0c203b] bg-blue-600 text-white transition hover:bg-blue-500"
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

                    <p className="mt-1 text-sm text-slate-400">
                      {profile.role}
                    </p>

                    <p className="mt-2 text-xs text-slate-500">
                      JPG, PNG or WEBP. Maximum 2MB.
                    </p>
                  </div>
                </div>

                {/* Profile Form */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-300">
                      Full Name
                    </label>

                    <div className="relative">
                      <User
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                      />

                      <input
                        type="text"
                        name="name"
                        value={profile.name}
                        onChange={handleProfileChange}
                        placeholder="Enter full name"
                        className="w-full rounded-xl border border-slate-700 bg-[#07182e] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-300">
                      Email Address
                    </label>

                    <div className="relative">
                      <Mail
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                      />

                      <input
                        type="email"
                        name="email"
                        value={profile.email}
                        onChange={handleProfileChange}
                        placeholder="Enter email"
                        className="w-full rounded-xl border border-slate-700 bg-[#07182e] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-300">
                      Phone Number
                    </label>

                    <div className="relative">
                      <Phone
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                      />

                      <input
                        type="tel"
                        name="phone"
                        value={profile.phone}
                        onChange={handleProfileChange}
                        placeholder="Enter phone number"
                        className="w-full rounded-xl border border-slate-700 bg-[#07182e] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-300">
                      Admin Role
                    </label>

                    <div className="relative">
                      <Shield
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                      />

                      <input
                        type="text"
                        value={profile.role}
                        readOnly
                        className="w-full cursor-not-allowed rounded-xl border border-slate-700 bg-[#07182e] py-3 pl-11 pr-4 text-sm text-slate-400 outline-none"
                      />
                    </div>
                  </div>

                </div>
              </div>

              {/* Account Information */}
              <div className="rounded-2xl border border-slate-800 bg-[#0c203b] p-5 sm:p-7">
                <h3 className="mb-5 text-lg font-bold">
                  Account Information
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <div className="rounded-xl border border-slate-800 bg-[#07182e] p-4">
                    <div className="mb-2 flex items-center gap-2 text-slate-400">
                      <Shield size={16} />
                      <span className="text-xs">
                        Account Type
                      </span>
                    </div>

                    <p className="font-semibold text-white">
                      Administrator
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-[#07182e] p-4">
                    <div className="mb-2 flex items-center gap-2 text-slate-400">
                      <CheckCircle2 size={16} />
                      <span className="text-xs">
                        Account Status
                      </span>
                    </div>

                    <p className="font-semibold text-green-400">
                      Active
                    </p>
                  </div>

                </div>
              </div>

            </div>
          )}

          {/* Preferences */}
          {activeTab === "preferences" && (
            <div className="space-y-6">

              <div className="rounded-2xl border border-slate-800 bg-[#0c203b] p-5 sm:p-7">

                <div className="mb-7">
                  <h2 className="text-xl font-bold">
                    Application Preferences
                  </h2>

                  <p className="mt-2 text-sm text-slate-400">
                    Customize your MoneyTrack application experience.
                  </p>
                </div>

                <div className="space-y-6">

                  {/* Language */}
                  <div className="flex flex-col justify-between gap-3 border-b border-slate-800 pb-6 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                        <Globe size={19} />
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold">
                          Language
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                          Choose your preferred language.
                        </p>
                      </div>
                    </div>

                    <select
                      name="language"
                      value={preferences.language}
                      onChange={handlePreferenceChange}
                      className="rounded-xl border border-slate-700 bg-[#07182e] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                    >
                      <option value="English">English</option>
                      <option value="Gujarati">Gujarati</option>
                      <option value="Hindi">Hindi</option>
                    </select>
                  </div>

                  {/* Currency */}
                  <div className="flex flex-col justify-between gap-3 border-b border-slate-800 pb-6 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-500/10 text-green-400">
                        <IndianRupee size={19} />
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold">
                          Currency
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                          Select your default currency.
                        </p>
                      </div>
                    </div>

                    <select
                      name="currency"
                      value={preferences.currency}
                      onChange={handlePreferenceChange}
                      className="rounded-xl border border-slate-700 bg-[#07182e] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                    >
                      <option value="INR">INR (₹)</option>
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                    </select>
                  </div>

                  {/* Date Format */}
                  <div className="flex flex-col justify-between gap-3 border-b border-slate-800 pb-6 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400">
                        <CalendarDays size={19} />
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold">
                          Date Format
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                          Choose how dates are displayed.
                        </p>
                      </div>
                    </div>

                    <select
                      name="dateFormat"
                      value={preferences.dateFormat}
                      onChange={handlePreferenceChange}
                      className="rounded-xl border border-slate-700 bg-[#07182e] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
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

                  {/* Compact Sidebar */}
                  <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-6">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/10 text-orange-400">
                        <PanelLeft size={19} />
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold">
                          Compact Sidebar
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                          Use a compact navigation sidebar.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggle("compactSidebar")}
                      className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                        preferences.compactSidebar
                          ? "bg-blue-600"
                          : "bg-slate-700"
                      }`}
                    >
                      <span
                        className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
                          preferences.compactSidebar
                            ? "left-6"
                            : "left-1"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Animations */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-500/10 text-pink-400">
                        <Sparkles size={19} />
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold">
                          Animations
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                          Enable application animations.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggle("animations")}
                      className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                        preferences.animations
                          ? "bg-blue-600"
                          : "bg-slate-700"
                      }`}
                    >
                      <span
                        className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
                          preferences.animations
                            ? "left-6"
                            : "left-1"
                        }`}
                      />
                    </button>
                  </div>

                </div>
              </div>

              {/* Preferences Summary */}
              <div className="rounded-2xl border border-slate-800 bg-[#0c203b] p-5 sm:p-7">
                <h3 className="mb-5 text-lg font-bold">
                  Preferences Summary
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                  <div className="rounded-xl bg-[#07182e] p-4">
                    <p className="text-xs text-slate-500">
                      Language
                    </p>

                    <p className="mt-2 font-semibold">
                      {preferences.language}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#07182e] p-4">
                    <p className="text-xs text-slate-500">
                      Currency
                    </p>

                    <p className="mt-2 font-semibold">
                      {preferences.currency}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#07182e] p-4">
                    <p className="text-xs text-slate-500">
                      Date Format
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
