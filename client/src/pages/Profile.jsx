
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  User,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  Camera,
  ShieldCheck,
  Lock,
  Bell,
  Wallet,
  ArrowLeft,
  Save,
  RotateCcw,
  Eye,
  EyeOff,
  CheckCircle2,
  CreditCard,
  Globe,
  KeyRound,
  UserRound,
  Settings,
  Sparkles,
  Clock,
  BadgeCheck,
} from "lucide-react";

import {
  getMyProfile,
  updateMyProfile,
  changeMyPassword,
} from "../services/api";

// =====================================
// DEFAULT NOTIFICATIONS
// =====================================

const defaultNotifications = {
  budgetAlerts: true,
  transactionUpdates: true,
  monthlyReports: true,
  securityAlerts: true,
  savingsReminders: false,
};

// =====================================
// FORM FIELD COMPONENT
// IMPORTANT: Keep outside Profile
// =====================================

const FormField = ({ icon: Icon, label, children }) => (
  <div className="min-w-0">
    <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2">
      <span className="bg-blue-500/10 p-1.5 rounded-lg">
        <Icon size={16} className="text-blue-400" />
      </span>
      {label}
    </label>
    {children}
  </div>
);

// =====================================
// PROFILE COMPONENT
// =====================================

const Profile = () => {
  const [activeTab, setActiveTab] = useState("personal");

  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    dateOfBirth: "",
    gender: "",
    occupation: "",
    bio: "",
    profileImage: "",
    role: "user",
    status: "active",
    createdAt: "",
  });

  const [originalProfile, setOriginalProfile] = useState(null);

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [notifications, setNotifications] = useState(
    defaultNotifications
  );

  // =====================================
  // LOAD PROFILE
  // =====================================

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyProfile();

      const user = response.user || response.data?.user;

      if (!user) {
        throw new Error("Profile information not found.");
      }

      const profileData = {
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        location: user.location || "",
        dateOfBirth: user.dateOfBirth
          ? String(user.dateOfBirth).slice(0, 10)
          : "",
        gender: user.gender || "",
        occupation: user.occupation || "",
        bio: user.bio || "",
        profileImage: user.profileImage || "",
        role: user.role || "user",
        status: user.status || "active",
        createdAt: user.createdAt || "",
      };

      setProfile(profileData);
      setOriginalProfile(profileData);

      setNotifications({
        ...defaultNotifications,
        ...(user.notifications || {}),
      });
    } catch (err) {
      setError(err.message || "Unable to load profile.");
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // SUCCESS MESSAGE AUTO HIDE
  // =====================================

  useEffect(() => {
    if (!success) return;

    const timer = setTimeout(() => {
      setSuccess("");
    }, 3500);

    return () => clearTimeout(timer);
  }, [success]);

  // =====================================
  // ERROR MESSAGE AUTO HIDE
  // =====================================

  useEffect(() => {
    if (!error) return;

    const timer = setTimeout(() => {
      setError("");
    }, 4500);

    return () => clearTimeout(timer);
  }, [error]);

  // =====================================
  // PROFILE INPUT CHANGE
  // =====================================

  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =====================================
  // PASSWORD INPUT CHANGE
  // =====================================

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswords((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =====================================
  // NOTIFICATION CHANGE
  // =====================================

  const handleNotificationChange = (name) => {
    setNotifications((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  // =====================================
  // TAB CHANGE
  // =====================================

  const changeTab = (id) => {
    setActiveTab(id);
    setError("");
    setSuccess("");
  };

  // =====================================
  // PROFILE IMAGE CHANGE
  // =====================================

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size should be less than 5 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      setProfile((prev) => ({
        ...prev,
        profileImage: reader.result,
      }));

      setError("");
    };

    reader.onerror = () => {
      setError("Unable to read selected image.");
    };

    reader.readAsDataURL(file);
  };

  // =====================================
  // SAVE PERSONAL PROFILE
  // =====================================

  const handleSaveProfile = async () => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (!profile.name.trim()) {
        setError("Name is required.");
        return;
      }

      if (!profile.email.trim()) {
        setError("Email is required.");
        return;
      }

      const response = await updateMyProfile({
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
        location: profile.location,
        dateOfBirth: profile.dateOfBirth,
        gender: profile.gender,
        occupation: profile.occupation,
        bio: profile.bio,
        profileImage: profile.profileImage,
      });

      const updatedUser =
        response.user || response.data?.user;

      if (updatedUser) {
        const updatedProfile = {
          ...profile,
          name: updatedUser.name ?? profile.name,
          email: updatedUser.email ?? profile.email,
          phone: updatedUser.phone ?? profile.phone,
          location: updatedUser.location ?? profile.location,
          dateOfBirth: updatedUser.dateOfBirth
            ? String(updatedUser.dateOfBirth).slice(0, 10)
            : profile.dateOfBirth,
          gender: updatedUser.gender ?? profile.gender,
          occupation: updatedUser.occupation ?? profile.occupation,
          bio: updatedUser.bio ?? profile.bio,
          profileImage: updatedUser.profileImage ?? profile.profileImage,
          role: updatedUser.role ?? profile.role,
          status: updatedUser.status ?? profile.status,
          createdAt: updatedUser.createdAt ?? profile.createdAt,
        };

        setProfile(updatedProfile);
        setOriginalProfile(updatedProfile);
      } else {
        await loadProfile();
      }

      setSuccess(
        response.message || "Profile updated successfully!"
      );
    } catch (err) {
      setError(err.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // RESET PROFILE
  // =====================================

  const handleReset = () => {
    if (!originalProfile) return;

    setProfile({ ...originalProfile });
    setError("");
    setSuccess("Profile changes have been reset.");
  };

  // =====================================
  // CHANGE PASSWORD
  // =====================================

  const handleSavePassword = async () => {
    setError("");
    setSuccess("");

    if (
      !passwords.currentPassword ||
      !passwords.newPassword ||
      !passwords.confirmPassword
    ) {
      setError("Please fill all password fields.");
      return;
    }

    if (passwords.newPassword.length < 6) {
      setError(
        "New password must contain at least 6 characters."
      );
      return;
    }

    if (
      passwords.newPassword !== passwords.confirmPassword
    ) {
      setError(
        "New password and confirm password do not match."
      );
      return;
    }

    try {
      setSaving(true);

      const response = await changeMyPassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });

      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setShowPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);

      setSuccess(
        response.message || "Password updated successfully!"
      );
    } catch (err) {
      setError(err.message || "Unable to update password.");
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // SAVE NOTIFICATIONS
  // =====================================

  const handleSaveNotifications = async () => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await updateMyProfile({
        notifications,
      });

      const savedNotifications =
        response.user?.notifications ||
        response.data?.user?.notifications;

      if (savedNotifications) {
        setNotifications({
          ...defaultNotifications,
          ...savedNotifications,
        });
      }

      setSuccess(
        response.message || "Notification preferences saved!"
      );
    } catch (err) {
      setError(
        err.message || "Unable to save notifications."
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // TABS
  // =====================================

  const tabs = [
    {
      id: "personal",
      label: "Personal Info",
      icon: UserRound,
    },
    {
      id: "security",
      label: "Security",
      icon: ShieldCheck,
    },
    {
      id: "notifications",
      label: "Notifications",
      icon: Bell,
    },
  ];

  // =====================================
  // PROFILE INITIALS
  // =====================================

  const initials = profile.name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // =====================================
  // MEMBER SINCE
  // =====================================

  const memberSince = profile.createdAt
    ? new Date(profile.createdAt).toLocaleDateString("en-IN", {
        month: "short",
        year: "numeric",
      })
    : "Recently";

  const roleLabel =
    profile.role === "admin"
      ? "Administrator"
      : "Personal User";

  // =====================================
  // INPUT STYLE
  // =====================================

  const fieldClass =
    "w-full bg-[#172d49] border border-[#29415f] rounded-xl px-4 py-3 text-white text-sm outline-none transition duration-300 hover:border-blue-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 placeholder:text-gray-500";

  // =====================================
  // NOTIFICATION ITEMS
  // =====================================

  const notificationItems = [
    {
      id: "budgetAlerts",
      title: "Budget Alerts",
      description: "Get notified when your budget limit is near.",
      icon: Wallet,
      color: "text-blue-400",
    },
    {
      id: "transactionUpdates",
      title: "Transaction Updates",
      description: "Receive updates about your income and expenses.",
      icon: CreditCard,
      color: "text-green-400",
    },
    {
      id: "monthlyReports",
      title: "Monthly Reports",
      description: "Get your monthly financial summary.",
      icon: CreditCard,
      color: "text-purple-400",
    },
    {
      id: "securityAlerts",
      title: "Security Alerts",
      description: "Receive important account security notifications.",
      icon: ShieldCheck,
      color: "text-orange-400",
    },
    {
      id: "savingsReminders",
      title: "Savings Reminders",
      description: "Get reminders to reach your savings goals.",
      icon: Sparkles,
      color: "text-cyan-400",
    },
  ];

  // =====================================
  // LOADING
  // =====================================

  if (loading) {
    return (
      <div className="min-h-screen bg-[#061326] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400">
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  // =====================================
  // MAIN UI
  // =====================================

  return (
    <div className="min-h-screen bg-[#061326] text-white overflow-hidden">
      <style>{`
        @keyframes profileFade {
          from { opacity: 0; transform: translateY(25px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes profileScale {
          from { opacity: 0; transform: scale(.94); }
          to { opacity: 1; transform: scale(1); }
        }

        .profile-fade {
          animation: profileFade .7s ease both;
        }

        .profile-scale {
          animation: profileScale .6s ease both;
        }

        .profile-card {
          transition: all .3s ease;
        }

        .profile-card:hover {
          transform: translateY(-3px);
          border-color: rgba(59,130,246,.45);
          box-shadow: 0 12px 30px rgba(0,0,0,.18);
        }

        .profile-button {
          transition: all .25s ease;
        }

        .profile-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 22px rgba(59,130,246,.2);
        }

        .profile-tab {
          transition: all .25s ease;
        }

        .profile-tab:hover {
          background: #172d49;
          transform: translateX(4px);
        }

        .profile-switch {
          transition: background-color .3s ease;
        }

        .profile-switch-dot {
          transition: left .3s ease;
        }

        @media (prefers-reduced-motion: reduce) {
          .profile-fade, .profile-scale {
            animation: none !important;
          }
          .profile-card, .profile-button, .profile-tab {
            transition: none !important;
          }
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* HEADER */}

        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 profile-fade">
          <div>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 text-gray-400 hover:text-blue-400 transition mb-4 text-sm"
            >
              <ArrowLeft size={17} />
              Back to Dashboard
            </Link>

            <h1 className="text-3xl md:text-4xl font-bold">
              My <span className="text-blue-400">Profile</span>
            </h1>

            <p className="text-gray-400 mt-2">
              Manage your personal information and account settings.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-[#10243d] border border-[#1c3554] px-4 py-3 rounded-xl">
            <div className="bg-blue-500/15 p-2 rounded-lg">
              <ShieldCheck className="text-blue-400" size={21} />
            </div>

            <div>
              <p className="text-sm font-semibold">Your Account</p>
              <p className="text-xs text-green-400 capitalize">
                {profile.status}
              </p>
            </div>
          </div>
        </div>

        {/* MESSAGES */}

        {success && (
          <div className="mb-6 bg-green-500/10 border border-green-500/30 text-green-400 p-4 rounded-xl flex items-center gap-3">
            <CheckCircle2 size={20} />
            {success}
          </div>
        )}

        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* LEFT SIDE */}

          <div className="lg:col-span-4 space-y-6">

            {/* PROFILE CARD */}

            <div className="bg-[#0c203b] border border-[#1c3554] rounded-2xl p-6 text-center profile-card profile-scale">
              <div className="relative w-32 h-32 mx-auto mb-5">
                <div className="w-full h-full rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 p-1">
                  {profile.profileImage ? (
                    <img
                      src={profile.profileImage}
                      alt="Profile"
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full rounded-full bg-[#10243d] flex items-center justify-center text-4xl font-bold text-blue-400">
                      {initials || "U"}
                    </div>
                  )}
                </div>

                <label
                  htmlFor="profileUpload"
                  className="absolute bottom-1 right-1 bg-blue-500 hover:bg-blue-600 p-2.5 rounded-full cursor-pointer border-4 border-[#0c203b]"
                >
                  <Camera size={17} />
                </label>

                <input
                  type="file"
                  id="profileUpload"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </div>

              <h2 className="text-2xl font-bold">
                {profile.name || "Your Name"}
              </h2>

              <p className="text-gray-400 text-sm mt-1 break-all">
                {profile.email}
              </p>

              <div className="inline-flex items-center gap-2 mt-4 bg-green-500/10 border border-green-500/20 px-4 py-2 rounded-full text-green-400 text-xs font-medium">
                <BadgeCheck size={15} />
                {profile.role === "admin" ? "Admin Account" : "User Account"}
              </div>

              <div className="border-t border-[#1c3554] mt-6 pt-5 grid grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-center mb-2">
                    <Wallet className="text-blue-400" size={22} />
                  </div>
                  <p className="text-gray-400 text-xs">Account Type</p>
                  <p className="font-semibold text-sm mt-1">
                    {roleLabel}
                  </p>
                </div>

                <div>
                  <div className="flex justify-center mb-2">
                    <CalendarDays className="text-cyan-400" size={22} />
                  </div>
                  <p className="text-gray-400 text-xs">Member Since</p>
                  <p className="font-semibold text-sm mt-1">
                    {memberSince}
                  </p>
                </div>
              </div>
            </div>

            {/* ACCOUNT MENU */}

            <div className="bg-[#0c203b] border border-[#1c3554] rounded-2xl p-5 profile-card">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <Settings size={19} className="text-blue-400" />
                Account Settings
              </h3>

              <div className="space-y-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon;

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => changeTab(tab.id)}
                      className={`profile-tab w-full flex items-center justify-between p-3.5 rounded-xl text-left ${
                        activeTab === tab.id
                          ? "bg-blue-500/15 border border-blue-500/30 text-blue-400"
                          : "text-gray-400 border border-transparent"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon size={19} />
                        <span className="text-sm font-medium">
                          {tab.label}
                        </span>
                      </span>
                      <span className="text-xs">→</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SECURITY INFO */}

            <div className="bg-gradient-to-br from-blue-600/20 to-cyan-500/5 border border-blue-500/20 rounded-2xl p-5 profile-card">
              <div className="flex items-center gap-3 mb-3">
                <div className="bg-blue-500/20 p-2.5 rounded-xl">
                  <ShieldCheck className="text-blue-400" size={23} />
                </div>
                <h3 className="font-bold">Your Security Matters</h3>
              </div>

              <p className="text-gray-400 text-sm leading-6">
                Keep your account information updated and use a strong
                password to protect your financial data.
              </p>
            </div>
          </div>

          {/* RIGHT SIDE */}

          <div className="lg:col-span-8">
            <div className="bg-[#0c203b] border border-[#1c3554] rounded-2xl p-5 sm:p-7 profile-fade">

              {/* PERSONAL TAB */}

              {activeTab === "personal" && (
                <div>
                  <div className="flex items-center justify-between gap-3 mb-7">
                    <div>
                      <h2 className="text-xl md:text-2xl font-bold">
                        Personal Information
                      </h2>
                      <p className="text-gray-400 text-sm mt-1">
                        Update your personal details here.
                      </p>
                    </div>

                    <div className="bg-blue-500/15 p-3 rounded-xl">
                      <UserRound className="text-blue-400" size={24} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                    <FormField icon={User} label="Full Name">
                      <input
                        type="text"
                        name="name"
                        value={profile.name}
                        onChange={handleProfileChange}
                        placeholder="Enter your full name"
                        className={fieldClass}
                      />
                    </FormField>

                    <FormField icon={Mail} label="Email Address">
                      <input
                        type="email"
                        name="email"
                        value={profile.email}
                        onChange={handleProfileChange}
                        placeholder="Enter your email"
                        className={fieldClass}
                      />
                    </FormField>

                    <FormField icon={Phone} label="Phone Number">
                      <input
                        type="tel"
                        name="phone"
                        value={profile.phone}
                        onChange={handleProfileChange}
                        placeholder="Enter phone number"
                        className={fieldClass}
                      />
                    </FormField>

                    <FormField icon={CalendarDays} label="Date of Birth">
                      <input
                        type="date"
                        name="dateOfBirth"
                        value={profile.dateOfBirth}
                        onChange={handleProfileChange}
                        className={fieldClass}
                      />
                    </FormField>

                    <FormField icon={MapPin} label="Location">
                      <input
                        type="text"
                        name="location"
                        value={profile.location}
                        onChange={handleProfileChange}
                        placeholder="Enter your location"
                        className={fieldClass}
                      />
                    </FormField>

                    <FormField icon={UserRound} label="Gender">
                      <select
                        name="gender"
                        value={profile.gender}
                        onChange={handleProfileChange}
                        className={fieldClass}
                      >
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                        <option value="Prefer not to say">
                          Prefer not to say
                        </option>
                      </select>
                    </FormField>

                    <div className="sm:col-span-2">
                      <FormField icon={UserRound} label="Occupation">
                        <input
                          type="text"
                          name="occupation"
                          value={profile.occupation}
                          onChange={handleProfileChange}
                          placeholder="Enter your occupation"
                          className={fieldClass}
                        />
                      </FormField>
                    </div>

                    <div className="sm:col-span-2">
                      <FormField icon={Sparkles} label="About Me">
                        <textarea
                          name="bio"
                          value={profile.bio}
                          onChange={handleProfileChange}
                          rows="4"
                          maxLength={250}
                          placeholder="Write something about yourself..."
                          className={`${fieldClass} resize-none`}
                        />
                      </FormField>

                      <p className="text-gray-500 text-xs text-right mt-1">
                        {profile.bio.length}/250 characters
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 mt-8 pt-6 border-t border-[#1c3554]">
                    <button
                      type="button"
                      onClick={handleSaveProfile}
                      disabled={saving}
                      className="profile-button flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 font-semibold disabled:opacity-50"
                    >
                      <Save size={18} />
                      {saving ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                      type="button"
                      onClick={handleReset}
                      disabled={saving}
                      className="profile-button flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#172d49] hover:bg-[#203b5d] font-semibold text-gray-300 disabled:opacity-50"
                    >
                      <RotateCcw size={17} />
                      Reset
                    </button>
                  </div>
                </div>
              )}

              {/* SECURITY TAB */}

              {activeTab === "security" && (
                <div>
                  <div className="flex items-center justify-between gap-3 mb-7">
                    <div>
                      <h2 className="text-xl md:text-2xl font-bold">
                        Security Settings
                      </h2>
                      <p className="text-gray-400 text-sm mt-1">
                        Change your password to keep your account secure.
                      </p>
                    </div>

                    <div className="bg-green-500/15 p-3 rounded-xl">
                      <ShieldCheck className="text-green-400" size={24} />
                    </div>
                  </div>

                  <div className="bg-[#172d49] border border-[#29415f] rounded-xl p-5 mb-6">
                    <div className="flex items-center gap-3 mb-2">
                      <Lock className="text-green-400" size={21} />
                      <h3 className="font-semibold">
                        Password Protection
                      </h3>
                    </div>

                    <p className="text-sm text-gray-400">
                      Use a strong password containing letters, numbers
                      and special characters.
                    </p>
                  </div>

                  <div className="space-y-5">

                    {/* CURRENT PASSWORD */}

                    <FormField icon={KeyRound} label="Current Password">
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          name="currentPassword"
                          value={passwords.currentPassword}
                          onChange={handlePasswordChange}
                          placeholder="Enter current password"
                          autoComplete="current-password"
                          className={`${fieldClass} pr-12`}
                        />

                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                        >
                          {showPassword ? (
                            <EyeOff size={18} />
                          ) : (
                            <Eye size={18} />
                          )}
                        </button>
                      </div>
                    </FormField>

                    {/* NEW PASSWORD */}

                    <FormField icon={KeyRound} label="New Password">
                      <div className="relative">
                        <input
                          type={showNewPassword ? "text" : "password"}
                          name="newPassword"
                          value={passwords.newPassword}
                          onChange={handlePasswordChange}
                          placeholder="Enter new password"
                          autoComplete="new-password"
                          className={`${fieldClass} pr-12`}
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setShowNewPassword((prev) => !prev)
                          }
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                        >
                          {showNewPassword ? (
                            <EyeOff size={18} />
                          ) : (
                            <Eye size={18} />
                          )}
                        </button>
                      </div>
                    </FormField>

                    {/* CONFIRM PASSWORD */}

                    <FormField
                      icon={KeyRound}
                      label="Confirm New Password"
                    >
                      <div className="relative">
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          name="confirmPassword"
                          value={passwords.confirmPassword}
                          onChange={handlePasswordChange}
                          placeholder="Confirm new password"
                          autoComplete="new-password"
                          className={`${fieldClass} pr-12`}
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setShowConfirmPassword((prev) => !prev)
                          }
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                        >
                          {showConfirmPassword ? (
                            <EyeOff size={18} />
                          ) : (
                            <Eye size={18} />
                          )}
                        </button>
                      </div>
                    </FormField>
                  </div>

                  <button
                    type="button"
                    onClick={handleSavePassword}
                    disabled={saving}
                    className="profile-button mt-7 flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 font-semibold disabled:opacity-50"
                  >
                    <Lock size={18} />
                    {saving ? "Updating..." : "Update Password"}
                  </button>

                  <div className="mt-8 border-t border-[#1c3554] pt-6">
                    <h3 className="font-semibold mb-3">
                      Account Security
                    </h3>

                    <div className="flex items-center justify-between gap-3 bg-[#172d49] p-4 rounded-xl">
                      <div className="flex items-center gap-3">
                        <ShieldCheck className="text-green-400" size={21} />

                        <div>
                          <p className="text-sm font-medium">
                            Account Status
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            Your account is currently {profile.status}.
                          </p>
                        </div>
                      </div>

                      <span className="text-green-400 text-xs font-semibold capitalize">
                        {profile.status}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* NOTIFICATIONS TAB */}

              {activeTab === "notifications" && (
                <div>
                  <div className="flex items-center justify-between gap-3 mb-7">
                    <div>
                      <h2 className="text-xl md:text-2xl font-bold">
                        Notification Settings
                      </h2>
                      <p className="text-gray-400 text-sm mt-1">
                        Choose which notifications you want to receive.
                      </p>
                    </div>

                    <div className="bg-purple-500/15 p-3 rounded-xl">
                      <Bell className="text-purple-400" size={24} />
                    </div>
                  </div>

                  <div className="space-y-4">
                    {notificationItems.map((item) => {
                      const Icon = item.icon;

                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-4 bg-[#172d49] border border-[#29415f] p-4 rounded-xl hover:border-blue-500/40 transition"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="bg-[#0c203b] p-3 rounded-xl shrink-0">
                              <Icon size={21} className={item.color} />
                            </div>

                            <div>
                              <h3 className="font-semibold text-sm">
                                {item.title}
                              </h3>

                              <p className="text-xs text-gray-400 mt-1">
                                {item.description}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            role="switch"
                            aria-checked={notifications[item.id]}
                            onClick={() =>
                              handleNotificationChange(item.id)
                            }
                            className={`profile-switch w-12 h-6 rounded-full shrink-0 relative ${
                              notifications[item.id]
                                ? "bg-blue-500"
                                : "bg-gray-600"
                            }`}
                          >
                            <span
                              className={`profile-switch-dot absolute top-1 w-4 h-4 rounded-full bg-white ${
                                notifications[item.id]
                                  ? "left-7"
                                  : "left-1"
                              }`}
                            />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveNotifications}
                    disabled={saving}
                    className="profile-button mt-7 flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 font-semibold disabled:opacity-50"
                  >
                    <Save size={18} />
                    {saving ? "Saving..." : "Save Preferences"}
                  </button>
                </div>
              )}
            </div>

            {/* BOTTOM INFORMATION */}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-6">

              <div className="bg-[#0c203b] border border-[#1c3554] rounded-2xl p-5 profile-card">
                <div className="flex items-center gap-3 mb-3">
                  <div className="bg-blue-500/15 p-3 rounded-xl">
                    <Globe className="text-blue-400" size={22} />
                  </div>
                  <h3 className="font-semibold">Personal Finance</h3>
                </div>

                <p className="text-sm text-gray-400 leading-6">
                  Manage your money, track transactions and achieve your
                  financial goals with MoneyTrack.
                </p>
              </div>

              <div className="bg-[#0c203b] border border-[#1c3554] rounded-2xl p-5 profile-card">
                <div className="flex items-center gap-3 mb-3">
                  <div className="bg-cyan-500/15 p-3 rounded-xl">
                    <Clock className="text-cyan-400" size={22} />
                  </div>
                  <h3 className="font-semibold">Account Activity</h3>
                </div>

                <p className="text-sm text-gray-400 leading-6">
                  Your account details are saved securely with your
                  MoneyTrack account.
                </p>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
