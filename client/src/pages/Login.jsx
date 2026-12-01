
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Wallet,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  ShieldCheck,
  Loader2,
} from "lucide-react";

import { loginUser } from "../services/api";

const Login = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // =====================================
  // LOGIN SUBMIT
  // =====================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please enter email and password.");
      return;
    }

    try {
      setLoading(true);

      // Common Login API for Client and Admin
      const response = await loginUser({
        email: email.trim().toLowerCase(),
        password,
      });

      // Check API Response
      if (!response?.success || !response?.user) {
        throw new Error(
          response?.message || "Login failed. Please try again."
        );
      }

      const user = response.user;
      const token = response.token;

      if (!user.role || !token) {
        throw new Error(
          "Authentication details are missing."
        );
      }

      const userRole = String(user.role)
        .trim()
        .toLowerCase();

      // =====================================
      // ADMIN LOGIN
      // =====================================

      if (userRole === "admin") {
        // Save Admin Authentication
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));
        localStorage.setItem("role", "admin");

        alert("Admin Login Successful!");

        // Open Admin Dashboard
        window.location.assign("/admin/dashboard");

        return;
      }

      // =====================================
      // CLIENT LOGIN
      // =====================================

      if (userRole === "user") {
        // Save Client Authentication
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));
        localStorage.setItem("role", "user");

        // Notify Navbar about Login
        window.dispatchEvent(new Event("authChanged"));

        alert("Client Login Successful!");

        // Client goes to Landing Page
        navigate("/", {
          replace: true,
        });

        return;
      }

      // =====================================
      // INVALID ROLE
      // =====================================

      throw new Error("Invalid account role.");

    } catch (err) {
      console.error("Login Error:", err);

      setError(
        err.message || "Something went wrong. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // LOGIN UI
  // =====================================

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#071426] px-4 py-10 relative overflow-hidden">

      {/* Background Effects */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-blue-600/20 blur-[120px] rounded-full"></div>

      <div className="absolute bottom-0 right-0 w-72 h-72 bg-cyan-500/10 blur-[120px] rounded-full"></div>

      <div className="w-full max-w-md relative z-10">

        {/* Back Home */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-gray-400 hover:text-blue-400 transition mb-7"
        >
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        {/* Login Card */}
        <div className="bg-[#10243d] border border-blue-900/50 rounded-2xl shadow-2xl p-7 sm:p-9">

          {/* Logo */}
          <div className="flex flex-col items-center mb-8">

            <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/30 mb-4">
              <Wallet size={32} className="text-white" />
            </div>

            <h1 className="text-3xl font-bold text-white">
              Money<span className="text-blue-400">Track</span>
            </h1>

            <p className="text-gray-400 text-sm mt-2 text-center">
              Welcome back! Login to manage your finances.
            </p>

          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm mb-5">
              {error}
            </div>
          )}

          {/* Login Form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >

            {/* Email */}
            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                Email Address
              </label>

              <div className="relative">

                <Mail
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  autoComplete="email"
                  className="w-full bg-[#071426] border border-gray-700 text-white rounded-lg py-3 pl-12 pr-4 outline-none focus:border-blue-500 transition"
                  required
                />

              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                Password
              </label>

              <div className="relative">

                <Lock
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full bg-[#071426] border border-gray-700 text-white rounded-lg py-3 pl-12 pr-12 outline-none focus:border-blue-500 transition"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-400"
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>

              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between gap-3">

              <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer">

                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) =>
                    setRememberMe(e.target.checked)
                  }
                  className="accent-blue-500"
                />

                Remember Me

              </label>

              <Link
                to="/forgot-password"
                className="text-sm text-blue-400 hover:text-blue-300 transition"
              >
                Forgot Password?
              </Link>

            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20"
            >
              {loading ? (
                <>
                  <Loader2
                    size={20}
                    className="animate-spin"
                  />
                  Logging In...
                </>
              ) : (
                "Login"
              )}
            </button>

          </form>

          {/* Security */}
          <div className="flex items-center justify-center gap-2 mt-6 text-gray-400 text-xs">
            <ShieldCheck
              size={16}
              className="text-green-400"
            />
            Your account and financial data are secure.
          </div>

          {/* Register */}
          <div className="text-center mt-7 pt-6 border-t border-gray-700">

            <p className="text-gray-400 text-sm">
              Don't have an account?{" "}

              <Link
                to="/register"
                className="text-blue-400 font-semibold hover:text-blue-300 transition"
              >
                Register Now
              </Link>
            </p>

          </div>

        </div>

        {/* Footer */}
        <p className="text-center text-gray-500 text-xs mt-6">
          © {new Date().getFullYear()} MoneyTrack. All rights reserved.
        </p>

      </div>
    </div>
  );
};

export default Login;
