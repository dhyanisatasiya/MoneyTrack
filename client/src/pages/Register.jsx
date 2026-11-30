
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Wallet,
  User,
  Mail,
  Phone,
  MapPin,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  TrendingDown,
  ChartNoAxesCombined,
  PiggyBank,
  Target,
  Activity,
} from "lucide-react";

import { registerUser } from "../services/api";

const Register = () => {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "phone"
          ? value.replace(/\D/g, "").slice(0, 10)
          : value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const phone = formData.phone.trim();
    const location = formData.location.trim();
    const password = formData.password;
    const confirmPassword = formData.confirmPassword;

    if (
      !name ||
      !email ||
      !phone ||
      !location ||
      !password ||
      !confirmPassword
    ) {
      setError("Please fill in all fields.");
      return;
    }

    if (name.length < 2) {
      setError("Name must contain at least 2 characters.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    try {
      setLoading(true);

      const response = await registerUser({
        name,
        email,
        phone,
        location,
        password,
      });

      console.log("REGISTER RESPONSE:", response);

      if (response?.success === true && response?.user?.email) {
        alert(
          "Registration Successful! Your account has been created successfully."
        );

        navigate("/login", {
          state: {
            registeredEmail: response.user.email,
            registrationSuccess: true,
          },
          replace: true,
        });

        return;
      }

      setError(
        response?.message || "Registration failed. Please try again."
      );
    } catch (err) {
      console.error("REGISTRATION ERROR:", err);

      setError(
        err.message || "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const chartBars = [45, 70, 55, 90, 65, 100, 75];

  return (
    <div className="relative min-h-screen bg-[#061326] flex items-center justify-center p-3 sm:p-5 overflow-x-hidden">

      {/* BACKGROUND VIDEO */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="fixed inset-0 w-full h-full object-cover"
      >
        <source src="/videos/finance-bg.mp4" type="video/mp4" />
      </video>

      {/* VIDEO OVERLAY */}
      <div className="fixed inset-0 bg-[#061326]/85 z-[1]"></div>

      {/* BACKGROUND GLOW */}
      <div className="fixed top-10 left-10 w-72 h-72 bg-blue-500/10 blur-[120px] rounded-full z-[1]"></div>
      <div className="fixed bottom-10 right-10 w-72 h-72 bg-cyan-500/10 blur-[120px] rounded-full z-[1]"></div>

      {/* MAIN CONTAINER */}
      <div className="relative z-10 w-full max-w-6xl bg-[#0c203b] rounded-[25px] overflow-hidden border border-blue-400/20 shadow-2xl">

        <div className="grid lg:grid-cols-2 min-h-full">

          {/* LEFT DASHBOARD PREVIEW SECTION */}
          <div className="relative bg-gradient-to-br from-[#071a32] via-[#0b294c] to-[#103b70] flex items-center justify-center p-4 sm:p-5 lg:p-6 overflow-hidden min-h-[600px]">

            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "radial-gradient(#60a5fa 1px, transparent 1px)",
                backgroundSize: "25px 25px",
              }}
            />

            <div className="absolute w-80 h-80 bg-blue-500/20 blur-[100px] rounded-full top-10 left-10"></div>
            <div className="absolute w-72 h-72 bg-cyan-500/10 blur-[100px] rounded-full bottom-0 right-0"></div>

            <div className="relative z-10 w-full max-w-[460px]">

              <div className="mb-4 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-400/20 text-blue-300 px-3 py-1.5 rounded-full text-[11px] sm:text-xs mb-3">
                  <Sparkles size={14} />
                  Smart Personal Finance Management
                </div>

                <h2 className="text-2xl sm:text-3xl font-bold text-white leading-tight">
                  Your Money,
                  <span className="text-blue-400"> Your Future.</span>
                </h2>

                <p className="text-blue-100/60 text-xs sm:text-sm mt-2 leading-6">
                  Take control of your finances and make every financial
                  decision smarter.
                </p>
              </div>

              {/* TOTAL BALANCE CARD */}
              <div className="dashboard-float bg-[#10243d]/95 backdrop-blur-xl border border-blue-400/20 rounded-2xl p-4 sm:p-5 shadow-2xl shadow-blue-950/50">

                <div className="flex justify-between items-center mb-4">
                  <div>
                    <p className="text-gray-400 text-xs sm:text-sm">
                      Total Balance
                    </p>

                    <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
                      ₹85,500
                    </h2>

                    <p className="text-green-400 text-[11px] sm:text-xs mt-1 flex items-center gap-1">
                      <TrendingUp size={14} />
                      +12.8% this month
                    </p>
                  </div>

                  <div className="bg-blue-500/20 p-3 rounded-xl">
                    <Wallet className="text-blue-400" size={25} />
                  </div>
                </div>

                {/* INCOME AND EXPENSE */}
                <div className="grid grid-cols-2 gap-3">

                  <div className="bg-[#172e4b] border border-green-500/10 p-3 rounded-xl transition duration-300 hover:-translate-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400 text-xs">
                        Income
                      </span>

                      <TrendingUp className="text-green-400" size={16} />
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-green-400 mt-2">
                      ₹1,20,000
                    </h3>

                    <p className="text-gray-500 text-[10px] mt-1">
                      Total earnings
                    </p>
                  </div>

                  <div className="bg-[#172e4b] border border-red-500/10 p-3 rounded-xl transition duration-300 hover:-translate-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400 text-xs">
                        Expenses
                      </span>

                      <TrendingDown className="text-red-400" size={16} />
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-red-400 mt-2">
                      ₹34,500
                    </h3>

                    <p className="text-gray-500 text-[10px] mt-1">
                      Total spending
                    </p>
                  </div>

                </div>

                {/* CHART CARD */}
                <div className="bg-[#172e4b] border border-white/5 rounded-xl p-3 sm:p-4 mt-3">

                  <div className="flex justify-between items-center mb-3">
                    <div>
                      <h3 className="font-semibold text-white text-xs sm:text-sm">
                        Financial Overview
                      </h3>

                      <p className="text-gray-500 text-[10px] mt-1">
                        Weekly activity preview
                      </p>
                    </div>

                    <div className="bg-blue-500/10 p-2 rounded-lg">
                      <ChartNoAxesCombined
                        className="text-blue-400"
                        size={19}
                      />
                    </div>
                  </div>

                  <div className="flex items-end justify-between gap-2 h-20 sm:h-24 px-1">
                    {chartBars.map((height, index) => (
                      <div
                        key={index}
                        className="flex-1 h-full flex items-end justify-center"
                      >
                        <div
                          className="chart-bar w-full max-w-[27px] rounded-t-md bg-gradient-to-t from-blue-700 via-blue-500 to-cyan-400 shadow-lg shadow-blue-500/20"
                          style={{
                            height: `${height}%`,
                            animationDelay: `${index * 0.18}s`,
                          }}
                        ></div>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between text-gray-500 text-[10px] mt-2 px-1">
                    <span>Mon</span>
                    <span>Tue</span>
                    <span>Wed</span>
                    <span>Thu</span>
                    <span>Fri</span>
                    <span>Sat</span>
                    <span>Sun</span>
                  </div>

                  <div className="flex items-center gap-4 mt-3 border-t border-white/5 pt-3">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                      <span className="text-gray-400 text-[10px]">
                        Income
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                      <span className="text-gray-400 text-[10px]">
                        Savings
                      </span>
                    </div>
                  </div>

                </div>
              </div>

              {/* BOTTOM SMALL CARDS */}
              <div className="grid grid-cols-3 gap-2 mt-3">

                <div className="mini-float bg-[#10243d]/90 border border-blue-400/10 rounded-xl p-2.5 text-center">
                  <PiggyBank className="text-purple-400 mx-auto mb-1" size={19} />
                  <p className="text-white text-xs sm:text-sm font-bold">
                    ₹25,000
                  </p>
                  <p className="text-gray-500 text-[10px] mt-1">
                    Savings
                  </p>
                </div>

                <div className="mini-float bg-[#10243d]/90 border border-blue-400/10 rounded-xl p-2.5 text-center">
                  <Target className="text-cyan-400 mx-auto mb-1" size={19} />
                  <p className="text-white text-xs sm:text-sm font-bold">
                    75%
                  </p>
                  <p className="text-gray-500 text-[10px] mt-1">
                    Goals
                  </p>
                </div>

                <div className="mini-float bg-[#10243d]/90 border border-blue-400/10 rounded-xl p-2.5 text-center">
                  <Activity className="text-green-400 mx-auto mb-1" size={19} />
                  <p className="text-white text-xs sm:text-sm font-bold">
                    Active
                  </p>
                  <p className="text-gray-500 text-[10px] mt-1">
                    Tracking
                  </p>
                </div>

              </div>

              <div className="flex items-center justify-center gap-2 mt-4 text-blue-200/70 text-[11px] sm:text-xs">
                <ShieldCheck size={15} className="text-green-400" />
                Smart & Secure Money Management
              </div>

            </div>
          </div>

          {/* RIGHT REGISTER FORM */}
          <div className="flex flex-col justify-center px-5 py-8 sm:px-8 lg:px-10 lg:py-8">

            {/* LOGO */}
            <Link to="/" className="flex items-center gap-3 mb-4">
              <div className="bg-gradient-to-br from-cyan-400 to-blue-600 p-2 rounded-xl shadow-lg shadow-blue-500/30">
                <Wallet className="text-white" size={23} />
              </div>

              <span className="text-xl font-bold text-white">
                Money<span className="text-blue-400">Track</span>
              </span>
            </Link>

            {/* HEADING */}
            <div className="mb-4">
              <div className="inline-flex items-center gap-2 bg-blue-500/10 text-blue-300 px-3 py-1 rounded-full text-[11px] mb-2">
                <Sparkles size={13} />
                Get Started Today
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">
                Create <span className="text-blue-500">Account</span>
              </h1>

              <p className="text-gray-400 text-xs sm:text-sm">
                Join MoneyTrack and manage your money smarter.
              </p>
            </div>

            {/* FORM */}
            <form onSubmit={handleSubmit} className="space-y-3">

              {/* FULL NAME */}
              <div className="relative">
                <User
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  size={17}
                />

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Full Name"
                  required
                  className="w-full bg-[#172d49] border border-white/10 rounded-xl py-2.5 pl-11 pr-4 text-white text-xs sm:text-sm placeholder-gray-400 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                />
              </div>

              {/* EMAIL */}
              <div className="relative">
                <Mail
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  size={17}
                />

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Email Address"
                  required
                  className="w-full bg-[#172d49] border border-white/10 rounded-xl py-2.5 pl-11 pr-4 text-white text-xs sm:text-sm placeholder-gray-400 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                />
              </div>

              {/* MOBILE NUMBER */}
              <div className="relative">
                <Phone
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  size={17}
                />

                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Mobile Number"
                  maxLength={10}
                  inputMode="numeric"
                  required
                  className="w-full bg-[#172d49] border border-white/10 rounded-xl py-2.5 pl-11 pr-4 text-white text-xs sm:text-sm placeholder-gray-400 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                />
              </div>

              {/* LOCATION */}
              <div className="relative">
                <MapPin
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  size={17}
                />

                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="City / Location"
                  required
                  className="w-full bg-[#172d49] border border-white/10 rounded-xl py-2.5 pl-11 pr-4 text-white text-xs sm:text-sm placeholder-gray-400 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                />
              </div>

              {/* PASSWORD */}
              <div className="relative">
                <Lock
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  size={17}
                />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Password"
                  minLength={6}
                  required
                  className="w-full bg-[#172d49] border border-white/10 rounded-xl py-2.5 pl-11 pr-11 text-white text-xs sm:text-sm placeholder-gray-400 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>

              {/* CONFIRM PASSWORD */}
              <div className="relative">
                <Lock
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  size={17}
                />

                <input
                  type={showConfirm ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm Password"
                  required
                  className="w-full bg-[#172d49] border border-white/10 rounded-xl py-2.5 pl-11 pr-11 text-white text-xs sm:text-sm placeholder-gray-400 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                />

                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>

              {/* ERROR */}
              {error && (
                <p className="text-red-400 text-xs">{error}</p>
              )}

              {/* TERMS */}
              <div className="flex items-start gap-2 text-[11px] sm:text-xs text-gray-400">
                <input
                  type="checkbox"
                  required
                  className="mt-0.5 accent-blue-500"
                />

                <p>
                  I agree to the

                  <Link
                    to="/terms"
                    className="text-blue-400 mx-1 hover:underline"
                  >
                    Terms & Conditions
                  </Link>

                  and

                  <Link
                    to="/privacy"
                    className="text-blue-400 ml-1 hover:underline"
                  >
                    Privacy Policy
                  </Link>.
                </p>
              </div>

              {/* CREATE ACCOUNT */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 disabled:opacity-60 text-white text-sm font-semibold py-3 rounded-xl transition duration-300 shadow-lg shadow-blue-600/20 hover:-translate-y-0.5"
              >
                {loading ? "Creating Account..." : "Create My Account"}

                {!loading && <ArrowRight size={17} />}
              </button>

            </form>

            {/* DIVIDER */}
            <div className="flex items-center gap-3 my-3">
              <div className="flex-1 h-px bg-white/10" />

              <span className="text-gray-400 text-[11px]">
                or
              </span>

              <div className="flex-1 h-px bg-white/10" />
            </div>

            {/* SOCIAL LOGIN */}
            <div className="grid grid-cols-2 gap-3">

              <button
                type="button"
                className="flex items-center justify-center gap-2 border border-white/20 rounded-full py-2.5 text-white text-[10px] sm:text-xs hover:bg-white/10 transition"
              >
                <svg viewBox="0 0 48 48" width="17" height="17">
                  <path
                    fill="#4285F4"
                    d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15z"
                  />

                  <path
                    fill="#34A853"
                    d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4.1 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44z"
                  />

                  <path
                    fill="#FBBC05"
                    d="M12.6 27.5a12 12 0 0 1 0-7v-5.3H5.8a20 20 0 0 0 0 17.6z"
                  />

                  <path
                    fill="#EA4335"
                    d="M24 12.1c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 6.2 29.5 4 24 4A20 20 0 0 0 5.8 15.2l6.8 5.3c1.6-4.8 6.1-8.4 11.4-8.4z"
                  />
                </svg>

                Continue with Google
              </button>

              <button
                type="button"
                className="flex items-center justify-center gap-2 border border-white/20 rounded-full py-2.5 text-white text-[10px] sm:text-xs hover:bg-white/10 transition"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="17"
                  height="17"
                  fill="currentColor"
                >
                  <path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.05c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.33-1.76-1.33-1.76-1.09-.75.08-.74.08-.74 1.2.08 1.84 1.23 1.84 1.23 1.07 1.83 2.8 1.3 3.49.99.11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.34-5.47-5.95 0-1.31.47-2.38 1.23-3.22-.12-.3-.53-1.52.12-3.17 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.3-1.55 3.3-1.23 3.3-1.23.65 1.65.24 2.87.12 3.17.77.84 1.23 1.91 1.23 3.22 0 4.62-2.8 5.64-5.48 5.94.43.37.81 1.1.81 2.22v3.29c0 .32.22.69.83.57A12 12 0 0 0 12 .5z" />
                </svg>

                Continue with GitHub
              </button>

            </div>

            {/* SECURITY */}
            <div className="flex items-center justify-center gap-2 mt-3 text-[11px] text-gray-400">
              <ShieldCheck size={15} className="text-green-400" />
              Your information is safe and secure.
            </div>

            {/* LOGIN */}
            <p className="text-center text-gray-400 mt-3 text-xs sm:text-sm">
              Already have an account?

              <Link
                to="/login"
                className="text-blue-400 hover:text-blue-300 font-semibold ml-1"
              >
                Login
              </Link>
            </p>

            {/* FOOTER */}
            <p className="text-center text-gray-500 text-[10px] mt-3">
              © 2026 MoneyTrack. All rights reserved.
            </p>

          </div>
        </div>
      </div>

      {/* ANIMATIONS */}
      <style>{`
        @keyframes dashboardFloat {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-6px);
          }
        }

        @keyframes chartMove {
          0%, 100% {
            transform: translateY(0px);
            filter: brightness(1);
          }
          50% {
            transform: translateY(-9px);
            filter: brightness(1.3);
          }
        }

        @keyframes miniFloat {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-4px);
          }
        }

        .dashboard-float {
          animation: dashboardFloat 5s ease-in-out infinite;
        }

        .chart-bar {
          animation: chartMove 2.2s ease-in-out infinite;
          transform-origin: bottom;
        }

        .mini-float {
          animation: miniFloat 4s ease-in-out infinite;
        }

        .mini-float:nth-child(2) {
          animation-delay: 0.5s;
        }

        .mini-float:nth-child(3) {
          animation-delay: 1s;
        }

        @media (prefers-reduced-motion: reduce) {
          .dashboard-float,
          .chart-bar,
          .mini-float {
            animation: none;
          }
        }
      `}</style>

    </div>
  );
};

export default Register;
