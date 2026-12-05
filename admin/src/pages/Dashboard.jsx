
import React, { useEffect, useState } from "react";
import { formatDateByPreference } from "../utils/preferences";
import { usePreferences } from "../context/PreferencesContext";

import {
  Users,
  UserCheck,
  UserX,
  Wallet,
  TrendingUp,
  TrendingDown,
  Receipt,
  Tags,
  RefreshCw,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight,
  CalendarDays,
  Activity,
  ShieldCheck,
} from "lucide-react";

import { getAdminDashboard } from "../services/api";

// =====================================
// FORMAT CURRENCY
// =====================================
const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
};

// =====================================
// FORMAT DATE
// =====================================
const formatDate = (date) => {
  if (!date) return "N/A";
  return formatDateByPreference(date);
};

// =====================================
// STAT CARD
// =====================================
const StatCard = ({
  title,
  value,
  icon: Icon,
  color,
  description,
  isCurrency = false,
}) => {
  return (
    <div className="bg-[#10243d] border border-white/5 rounded-2xl p-5 hover:border-blue-500/30 transition duration-300">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-gray-400 text-sm">{title}</p>

          <h3 className="text-2xl font-bold text-white mt-3 break-all">
            {isCurrency ? formatCurrency(value) : Number(value || 0).toLocaleString("en-IN")}
          </h3>
        </div>

        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}
        >
          <Icon size={23} />
        </div>
      </div>

      <p className="text-gray-500 text-xs mt-4">
        {description}
      </p>
    </div>
  );
};

// =====================================
// DASHBOARD
// =====================================
const Dashboard = () => {
  usePreferences();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================
  // FETCH ADMIN DASHBOARD DATA
  // =====================================
  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdminDashboard();

      if (!response?.success || !response?.dashboard) {
        throw new Error(
          response?.message || "Failed to fetch dashboard data."
        );
      }

      setDashboard(response.dashboard);
    } catch (err) {
      console.error("ADMIN DASHBOARD ERROR:", err);

      setError(
        err.message || "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // LOAD DATA
  // =====================================
  useEffect(() => {
    fetchDashboard();
  }, []);

  // =====================================
  // LOADING SCREEN
  // =====================================
  if (loading) {
    return (
      <div className="min-h-screen bg-[#061326] flex items-center justify-center px-5">
        <div className="text-center">
          <div className="w-14 h-14 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mx-auto"></div>

          <p className="text-gray-300 mt-5 font-medium">
            Loading Admin Dashboard...
          </p>

          <p className="text-gray-500 text-sm mt-2">
            Fetching your latest platform data
          </p>
        </div>
      </div>
    );
  }

  // =====================================
  // ERROR SCREEN
  // =====================================
  if (error) {
    return (
      <div className="min-h-screen bg-[#061326] flex items-center justify-center px-5">
        <div className="bg-[#10243d] border border-red-500/20 rounded-2xl p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto">
            <AlertCircle size={32} className="text-red-400" />
          </div>

          <h2 className="text-xl font-bold text-white mt-5">
            Dashboard Loading Failed
          </h2>

          <p className="text-red-300 text-sm mt-3 break-words">
            {error}
          </p>

          <button
            onClick={fetchDashboard}
            className="mt-6 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl flex items-center justify-center gap-2 mx-auto transition"
          >
            <RefreshCw size={18} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // =====================================
  // DASHBOARD DATA
  // =====================================
  const {
    totalUsers = 0,
    activeUsers = 0,
    blockedUsers = 0,
    totalIncome = 0,
    totalExpenses = 0,
    totalTransactions = 0,
    totalCategories = 0,
    platformBalance = 0,
    recentTransactions = [],
    recentUsers = [],
  } = dashboard || {};

  // =====================================
  // MAIN UI
  // =====================================
  return (
    <div className="min-h-screen bg-[#061326] text-white p-5 sm:p-7 lg:p-8">

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 mb-8">

        <div>
          <div className="flex items-center gap-2 text-blue-400 text-sm mb-2">
            <ShieldCheck size={17} />
            <span>Admin Control Panel</span>
          </div>

          <h1 className="text-3xl font-bold">
            Dashboard
          </h1>

          <p className="text-gray-400 mt-2">
            Welcome back! Here's what's happening with MoneyTrack.
          </p>
        </div>

        <button
          onClick={fetchDashboard}
          className="bg-[#10243d] border border-white/10 hover:border-blue-500/50 px-5 py-3 rounded-xl flex items-center justify-center gap-2 text-sm transition"
        >
          <RefreshCw size={17} />
          Refresh Data
        </button>

      </div>

      {/* OVERVIEW */}
      <div className="flex items-center gap-2 mb-5">
        <Activity size={19} className="text-blue-400" />

        <h2 className="text-lg font-semibold">
          Platform Overview
        </h2>
      </div>

      {/* STATS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <StatCard
          title="Total Clients"
          value={totalUsers}
          icon={Users}
          color="bg-blue-500/10 text-blue-400"
          description="All registered client accounts"
        />

        <StatCard
          title="Active Clients"
          value={activeUsers}
          icon={UserCheck}
          color="bg-green-500/10 text-green-400"
          description="Currently active accounts"
        />

        <StatCard
          title="Blocked Clients"
          value={blockedUsers}
          icon={UserX}
          color="bg-red-500/10 text-red-400"
          description="Blocked client accounts"
        />

        <StatCard
          title="Total Transactions"
          value={totalTransactions}
          icon={Receipt}
          color="bg-purple-500/10 text-purple-400"
          description="All platform transactions"
        />

        <StatCard
          title="Total Income"
          value={totalIncome}
          icon={TrendingUp}
          color="bg-emerald-500/10 text-emerald-400"
          description="Combined client income"
          isCurrency
        />

        <StatCard
          title="Total Expenses"
          value={totalExpenses}
          icon={TrendingDown}
          color="bg-orange-500/10 text-orange-400"
          description="Combined client expenses"
          isCurrency
        />

        <StatCard
          title="Platform Balance"
          value={platformBalance}
          icon={Wallet}
          color="bg-cyan-500/10 text-cyan-400"
          description="Income minus expenses"
          isCurrency
        />

        <StatCard
          title="Total Categories"
          value={totalCategories}
          icon={Tags}
          color="bg-pink-500/10 text-pink-400"
          description="Currently active categories"
        />

      </div>

      {/* CLIENT ACCOUNT SUMMARY */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-8">

        {/* USER SUMMARY */}
        <div className="bg-[#10243d] border border-white/5 rounded-2xl p-6">

          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold">
                Client Account Summary
              </h2>

              <p className="text-gray-400 text-sm mt-1">
                User account status overview
              </p>
            </div>

            <Users className="text-blue-400" size={23} />
          </div>

          <div className="flex justify-between text-sm mb-3">
            <span className="text-gray-400">
              Active Accounts
            </span>

            <span className="text-green-400 font-semibold">
              {activeUsers}
            </span>
          </div>

          <div className="w-full h-3 rounded-full bg-gray-700 overflow-hidden">
            <div
              className="h-full bg-green-500 rounded-full transition-all duration-500"
              style={{
                width: `${totalUsers > 0 ? Math.min((activeUsers / totalUsers) * 100, 100) : 0}%`,
              }}
            />
          </div>

          <div className="flex justify-between text-sm mt-6 mb-3">
            <span className="text-gray-400">
              Blocked Accounts
            </span>

            <span className="text-red-400 font-semibold">
              {blockedUsers}
            </span>
          </div>

          <div className="w-full h-3 rounded-full bg-gray-700 overflow-hidden">
            <div
              className="h-full bg-red-500 rounded-full transition-all duration-500"
              style={{
                width: `${totalUsers > 0 ? Math.min((blockedUsers / totalUsers) * 100, 100) : 0}%`,
              }}
            />
          </div>

          <div className="grid grid-cols-2 gap-4 mt-7">

            <div className="bg-[#0b1b30] rounded-xl p-4">
              <p className="text-gray-400 text-xs">
                Total Clients
              </p>

              <h3 className="text-2xl font-bold mt-2">
                {totalUsers}
              </h3>
            </div>

            <div className="bg-[#0b1b30] rounded-xl p-4">
              <p className="text-gray-400 text-xs">
                Active Rate
              </p>

              <h3 className="text-2xl font-bold mt-2 text-green-400">
                {totalUsers > 0
                  ? `${((activeUsers / totalUsers) * 100).toFixed(1)}%`
                  : "0%"}
              </h3>
            </div>

          </div>

        </div>

        {/* FINANCIAL SUMMARY */}
        <div className="bg-[#10243d] border border-white/5 rounded-2xl p-6">

          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold">
                Financial Overview
              </h2>

              <p className="text-gray-400 text-sm mt-1">
                Platform-wide financial summary
              </p>
            </div>

            <Wallet className="text-cyan-400" size={23} />
          </div>

          <div className="bg-[#0b1b30] rounded-xl p-5 mb-4">
            <p className="text-gray-400 text-sm">
              Platform Balance
            </p>

            <h3 className="text-3xl font-bold text-white mt-2 break-all">
              {formatCurrency(platformBalance)}
            </h3>

            <p className="text-gray-500 text-xs mt-2">
              Total income minus total expenses
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">

            <div className="bg-green-500/5 border border-green-500/10 rounded-xl p-4">
              <div className="flex items-center gap-2 text-green-400">
                <ArrowUpRight size={18} />

                <span className="text-sm">
                  Income
                </span>
              </div>

              <h3 className="text-lg font-bold mt-3 break-all">
                {formatCurrency(totalIncome)}
              </h3>
            </div>

            <div className="bg-red-500/5 border border-red-500/10 rounded-xl p-4">
              <div className="flex items-center gap-2 text-red-400">
                <ArrowDownRight size={18} />

                <span className="text-sm">
                  Expenses
                </span>
              </div>

              <h3 className="text-lg font-bold mt-3 break-all">
                {formatCurrency(totalExpenses)}
              </h3>
            </div>

          </div>

        </div>

      </div>

      {/* RECENT DATA */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 mt-8">

        {/* RECENT TRANSACTIONS */}
        <div className="bg-[#10243d] border border-white/5 rounded-2xl overflow-hidden">

          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">
                Recent Transactions
              </h2>

              <p className="text-gray-400 text-sm mt-1">
                Latest platform transactions
              </p>
            </div>

            <Receipt size={22} className="text-blue-400" />
          </div>

          {recentTransactions.length === 0 ? (
            <div className="p-10 text-center">
              <Receipt size={35} className="text-gray-600 mx-auto" />

              <p className="text-gray-400 mt-3">
                No transactions found.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">

                <thead className="bg-[#0b1b30] text-gray-400 text-xs uppercase">
                  <tr>
                    <th className="px-5 py-4">Transaction</th>
                    <th className="px-5 py-4">Client</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Date</th>
                  </tr>
                </thead>

                <tbody>
                  {recentTransactions.map((transaction, index) => {
                    const isIncome = transaction.type === "income";

                    return (
                      <tr
                        key={transaction._id || index}
                        className="border-t border-white/5 hover:bg-white/[0.02]"
                      >
                        <td className="px-5 py-4">
                          <p className="text-white text-sm font-medium">
                            {transaction.title || "Transaction"}
                          </p>

                          <p className="text-gray-500 text-xs mt-1">
                            {transaction.category?.name || "Uncategorized"}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-gray-300 text-sm">
                          {transaction.userId?.name || "Client"}
                        </td>

                        <td className={`px-5 py-4 text-sm font-semibold whitespace-nowrap ${isIncome ? "text-green-400" : "text-red-400"}`}>
                          {isIncome ? "+" : "-"}
                          {formatCurrency(transaction.amount)}
                        </td>

                        <td className="px-5 py-4 text-gray-400 text-xs whitespace-nowrap">
                          {formatDate(transaction.date)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>

              </table>
            </div>
          )}

        </div>

        {/* RECENT CLIENTS */}
        <div className="bg-[#10243d] border border-white/5 rounded-2xl overflow-hidden">

          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">
                Recent Clients
              </h2>

              <p className="text-gray-400 text-sm mt-1">
                Latest registered accounts
              </p>
            </div>

            <UserCheck size={22} className="text-green-400" />
          </div>

          {recentUsers.length === 0 ? (
            <div className="p-10 text-center">
              <Users size={35} className="text-gray-600 mx-auto" />

              <p className="text-gray-400 mt-3">
                No clients registered yet.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">

              {recentUsers.map((user, index) => (
                <div
                  key={user._id || index}
                  className="p-5 flex items-center justify-between gap-4 hover:bg-white/[0.02] transition"
                >

                  <div className="flex items-center gap-3 min-w-0">

                    <div className="w-11 h-11 rounded-full bg-blue-500/10 text-blue-400 flex items-center justify-center font-bold shrink-0">
                      {user.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>

                    <div className="min-w-0">
                      <p className="text-white font-medium text-sm truncate">
                        {user.name || "Unknown User"}
                      </p>

                      <p className="text-gray-400 text-xs mt-1 truncate">
                        {user.email || "No email"}
                      </p>

                      <p className="text-gray-500 text-xs mt-1 flex items-center gap-1">
                        <CalendarDays size={12} />
                        {formatDate(user.createdAt)}
                      </p>
                    </div>

                  </div>

                  <span
                    className={`text-xs px-3 py-1.5 rounded-full shrink-0 ${
                      user.status === "active"
                        ? "bg-green-500/10 text-green-400"
                        : "bg-red-500/10 text-red-400"
                    }`}
                  >
                    {user.status || "Unknown"}
                  </span>

                </div>
              ))}

            </div>
          )}

        </div>

      </div>

      {/* FOOTER */}
      <div className="mt-8 pt-5 border-t border-white/5 flex flex-col sm:flex-row justify-between gap-2 text-gray-500 text-xs">
        <p>
          MoneyTrack Admin Dashboard © 2026
        </p>

        <p>
          <span className="text-green-400">●</span>
          {" "}Dashboard data loaded from MongoDB
        </p>
      </div>

    </div>
  );
};

export default Dashboard;
