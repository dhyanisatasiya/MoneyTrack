
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Eye,
  Target,
  CalendarDays,
  ChevronRight,
  Bell,
  ShoppingBag,
  Home,
  Car,
  Briefcase,
  MoreHorizontal,
  ChartNoAxesCombined,
  RefreshCw,
  AlertCircle,
  Plus,
} from "lucide-react";

import { getClientDashboard } from "../services/api";

// =====================================
// FORMAT CURRENCY
// =====================================

const formatCurrency = (amount = 0) => {
  return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
};

// =====================================
// COUNT UP COMPONENT
// =====================================

const CountUp = ({ value = 0 }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime = null;
    let frame;

    const duration = 1200;
    const target = Number(value) || 0;

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;

      const progress = Math.min(
        (timestamp - startTime) / duration,
        1
      );

      const ease = 1 - Math.pow(1 - progress, 4);

      setCount(Math.floor(target * ease));

      if (progress < 1) {
        frame = requestAnimationFrame(animate);
      }
    };

    frame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <>₹{count.toLocaleString("en-IN")}</>;
};

// =====================================
// SCROLL REVEAL
// =====================================

const Reveal = ({ children, delay = 0, className = "" }) => {
  const [visible, setVisible] = useState(false);
  const elementRef = React.useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={elementRef}
      style={{ transitionDelay: `${delay}ms` }}
      className={`
        transition-all duration-700 ease-out
        ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}
        ${className}
      `}
    >
      {children}
    </div>
  );
};

// =====================================
// ANIMATED PROGRESS BAR
// =====================================

const ProgressBar = ({
  progress = 0,
  color = "bg-blue-500",
  height = "h-2",
}) => {
  const [filled, setFilled] = useState(false);
  const progressRef = React.useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setFilled(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    if (progressRef.current) {
      observer.observe(progressRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const safeProgress = Math.min(
    100,
    Math.max(0, Number(progress) || 0)
  );

  return (
    <div
      ref={progressRef}
      className={`w-full ${height} bg-[#1a3452] rounded-full overflow-hidden`}
    >
      <div
        style={{
          width: filled ? `${safeProgress}%` : "0%",
        }}
        className={`
          ${color} h-full rounded-full
          transition-all duration-[1800ms] ease-out
          hover:brightness-125
        `}
      />
    </div>
  );
};

// =====================================
// DATE FORMAT
// =====================================

const formatDate = (dateValue) => {
  if (!dateValue) return "Date unavailable";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// =====================================
// TRANSACTION ICON
// =====================================

const getTransactionIcon = (categoryName = "") => {
  const category = categoryName.toLowerCase();

  if (
    category.includes("food") ||
    category.includes("grocery") ||
    category.includes("shopping")
  ) {
    return ShoppingBag;
  }

  if (
    category.includes("home") ||
    category.includes("rent") ||
    category.includes("housing")
  ) {
    return Home;
  }

  if (
    category.includes("transport") ||
    category.includes("travel") ||
    category.includes("fuel")
  ) {
    return Car;
  }

  if (
    category.includes("salary") ||
    category.includes("business") ||
    category.includes("freelance")
  ) {
    return Briefcase;
  }

  return Wallet;
};

// =====================================
// DASHBOARD
// =====================================

const Dashboard = () => {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // -----------------------------------
  // GET LOGGED-IN USER
  // -----------------------------------

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");

      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (err) {
      console.error("User data error:", err);
    }
  }, []);

  // -----------------------------------
  // FETCH CLIENT DASHBOARD
  // -----------------------------------

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      const response = await getClientDashboard();

      if (!response?.success || !response?.dashboard) {
        throw new Error(
          response?.message || "Unable to load dashboard data."
        );
      }

      setDashboard(response.dashboard);
    } catch (err) {
      console.error("DASHBOARD ERROR:", err);

      if (
        err.message?.toLowerCase().includes("token") ||
        err.message?.toLowerCase().includes("unauthorized")
      ) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login", { replace: true });
        return;
      }

      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  // -----------------------------------
  // DASHBOARD DATA
  // -----------------------------------

  const income = Number(dashboard?.income || 0);
  const expenses = Number(dashboard?.expenses || 0);

  const balance = Number(
    dashboard?.balance ?? income - expenses
  );

  const totalSaved = Number(
    dashboard?.savings?.totalSaved || 0
  );

  const totalTarget = Number(
    dashboard?.savings?.totalTarget || 0
  );

  const totalBudget = Number(
    dashboard?.budget?.totalBudget || 0
  );

  const totalSpent = Number(
    dashboard?.budget?.totalSpent || 0
  );

  const remainingBudget = Number(
    dashboard?.budget?.remaining ??
      totalBudget - totalSpent
  );

  const budgetProgress =
    totalBudget > 0
      ? Math.min(100, (totalSpent / totalBudget) * 100)
      : 0;

  const savingsProgress =
    totalTarget > 0
      ? Math.min(100, (totalSaved / totalTarget) * 100)
      : 0;

  const transactions = Array.isArray(
    dashboard?.recentTransactions
  )
    ? dashboard.recentTransactions
    : [];

  // -----------------------------------
  // MONTHLY CHART DATA
  // -----------------------------------

  const monthlySummary = Array.isArray(
    dashboard?.monthlySummary
  )
    ? dashboard.monthlySummary
    : [];

  const chartMonths = [];

  for (let i = 5; i >= 0; i--) {
    const date = new Date();
    date.setMonth(date.getMonth() - i);

    const year = date.getFullYear();
    const month = date.getMonth();

    const monthRecords = monthlySummary.filter((item) => {
      return (
        Number(item.month) === month + 1 &&
        Number(item.year) === year
      );
    });

    const monthIncome = monthRecords
      .filter((item) => item.type === "income")
      .reduce(
        (sum, item) =>
          sum + Number(item.total || item.amount || 0),
        0
      );

    const monthExpense = monthRecords
      .filter((item) => item.type === "expense")
      .reduce(
        (sum, item) =>
          sum + Number(item.total || item.amount || 0),
        0
      );

    chartMonths.push({
      day: date.toLocaleDateString("en-IN", {
        month: "short",
      }),
      income: monthIncome,
      expense: monthExpense,
    });
  }

  const maximumChartValue = Math.max(
    1,
    ...chartMonths.flatMap((item) => [
      item.income,
      item.expense,
    ])
  );

  // -----------------------------------
  // STAT CARDS
  // -----------------------------------

  const stats = [
    {
      title: "Total Balance",
      amount: balance,
      description: "Your available balance",
      icon: Wallet,
      iconBg: "bg-blue-500/15",
      iconColor: "text-blue-400",
    },
    {
      title: "Total Income",
      amount: income,
      description: "Your total earnings",
      icon: TrendingUp,
      iconBg: "bg-green-500/15",
      iconColor: "text-green-400",
    },
    {
      title: "Total Expenses",
      amount: expenses,
      description: "Your total spending",
      icon: TrendingDown,
      iconBg: "bg-red-500/15",
      iconColor: "text-red-400",
    },
    {
      title: "Total Savings",
      amount: totalSaved,
      description: "Your saved amount",
      icon: PiggyBank,
      iconBg: "bg-purple-500/15",
      iconColor: "text-purple-400",
    },
  ];

  // -----------------------------------
  // CURRENT USER NAME
  // -----------------------------------

  const displayName =
    user?.name ||
    user?.fullName ||
    "Client";

  const firstLetter = displayName
    .trim()
    .charAt(0)
    .toUpperCase();

  // =====================================
  // LOADING SCREEN
  // =====================================

  if (loading) {
    return (
      <div className="min-h-screen bg-[#061326] flex items-center justify-center text-white">
        <div className="text-center">
          <div className="w-14 h-14 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mx-auto mb-5" />

          <h2 className="text-lg font-semibold">
            Loading Your Dashboard
          </h2>

          <p className="text-gray-400 text-sm mt-2">
            Please wait while we fetch your financial data...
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
      <div className="min-h-screen bg-[#061326] flex items-center justify-center px-4 text-white">
        <div className="max-w-md w-full bg-[#0c203b] border border-red-500/20 rounded-2xl p-7 text-center">
          <div className="w-14 h-14 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={28} className="text-red-400" />
          </div>

          <h2 className="text-xl font-bold">
            Dashboard Could Not Load
          </h2>

          <p className="text-gray-400 text-sm mt-3">
            {error}
          </p>

          <button
            onClick={fetchDashboard}
            className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 font-semibold text-sm transition"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // =====================================
  // MAIN DASHBOARD UI
  // =====================================

  return (
    <div className="min-h-screen bg-[#061326] text-white overflow-hidden">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* HEADER */}

        <Reveal>
          <div className="flex justify-end items-center gap-3 mb-8">
            <button
              type="button"
              className="relative p-3 rounded-xl bg-[#10243d] border border-white/10 hover:bg-[#172d49] transition"
              title="Notifications"
            >
              <Bell size={20} className="text-gray-300" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full" />
            </button>

            <div className="flex items-center gap-3 bg-[#10243d] border border-white/10 rounded-xl px-4 py-2.5 hover:border-blue-400/50 transition">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center font-bold">
                {firstLetter}
              </div>

              <div>
                <p className="text-sm font-semibold">
                  {displayName}
                </p>
                <p className="text-xs text-gray-400">
                  Personal Account
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        {/* DATE AND ACTIONS */}

        <Reveal delay={100}>
          <div className="flex flex-col sm:flex-row justify-between gap-4 mb-7">
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <CalendarDays size={17} className="text-blue-400" />
              {new Date().toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/income"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-sm font-semibold transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-blue-500/30"
              >
                <Plus size={17} />
                Add Income
              </Link>

              <Link
                to="/expense"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/15 bg-[#10243d] hover:bg-[#172d49] text-sm font-semibold transition duration-300 hover:-translate-y-1"
              >
                <Plus size={17} />
                Add Expense
              </Link>
            </div>
          </div>
        </Reveal>

        {/* STAT CARDS */}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-7">
          {stats.map((item, index) => {
            const Icon = item.icon;

            return (
              <Reveal key={item.title} delay={index * 100}>
                <div className="group bg-[#0c203b] border border-white/10 rounded-2xl p-5 transition-all duration-500 hover:border-blue-400/50 hover:-translate-y-2 hover:shadow-xl hover:shadow-blue-950/40">
                  <div className="flex justify-between items-center mb-5">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${item.iconBg} transition duration-500 group-hover:rotate-12 group-hover:scale-110`}>
                      <Icon size={23} className={item.iconColor} />
                    </div>

                    <button
                      type="button"
                      className="text-gray-500 hover:text-white transition"
                    >
                      <MoreHorizontal size={21} />
                    </button>
                  </div>

                  <p className="text-gray-400 text-sm mb-2">
                    {item.title}
                  </p>

                  <h2 className="text-2xl font-bold mb-3">
                    <CountUp value={item.amount} />
                  </h2>

                  <p className="text-gray-500 text-xs">
                    {item.description}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* CHART AND BALANCE */}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-7">

          {/* MONTHLY CHART */}

          <Reveal className="lg:col-span-2">
            <div className="bg-[#0c203b] border border-white/10 rounded-2xl p-5 sm:p-6 h-full">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-7">
                <div>
                  <h2 className="text-lg font-bold">
                    Income & Expenses
                  </h2>

                  <p className="text-gray-400 text-xs mt-1">
                    Your last six months financial overview
                  </p>
                </div>

                <span className="bg-[#172d49] border border-white/10 text-gray-300 text-xs rounded-lg px-3 py-2">
                  Last 6 Months
                </span>
              </div>

              <div className="flex flex-wrap gap-5 mb-5">
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                  Income
                </div>

                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                  Expenses
                </div>
              </div>

              <div className="h-56 flex items-end justify-between gap-3 sm:gap-5 border-b border-white/10 relative">
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                  {[1, 2, 3, 4].map((item) => (
                    <div
                      key={item}
                      className="border-t border-dashed border-white/10 w-full"
                    />
                  ))}
                </div>

                {chartMonths.map((item, index) => {
                  const incomeHeight =
                    (item.income / maximumChartValue) * 100;

                  const expenseHeight =
                    (item.expense / maximumChartValue) * 100;

                  return (
                    <div
                      key={`${item.day}-${index}`}
                      className="relative z-10 flex-1 h-full flex flex-col justify-end items-center"
                    >
                      <div className="flex items-end gap-1.5 sm:gap-2 h-full">
                        <div
                          title={`Income: ${formatCurrency(item.income)}`}
                          style={{
                            height: `${incomeHeight}%`,
                            minHeight: item.income > 0 ? "3px" : "0",
                            animationDelay: `${index * 100}ms`,
                          }}
                          className="w-3 sm:w-6 bg-gradient-to-t from-blue-700 to-blue-400 rounded-t-md origin-bottom animate-[barGrow_1.2s_ease-out_both] hover:brightness-150 transition"
                        />

                        <div
                          title={`Expenses: ${formatCurrency(item.expense)}`}
                          style={{
                            height: `${expenseHeight}%`,
                            minHeight: item.expense > 0 ? "3px" : "0",
                            animationDelay: `${index * 100 + 100}ms`,
                          }}
                          className="w-3 sm:w-6 bg-gradient-to-t from-cyan-700 to-cyan-400 rounded-t-md origin-bottom animate-[barGrow_1.2s_ease-out_both] hover:brightness-150 transition"
                        />
                      </div>

                      <span className="text-gray-500 text-xs mt-3 mb-2">
                        {item.day}
                      </span>
                    </div>
                  );
                })}
              </div>

              {monthlySummary.length === 0 && (
                <p className="text-center text-gray-500 text-xs mt-4">
                  Your monthly chart will appear when transactions are added.
                </p>
              )}
            </div>
          </Reveal>

          {/* BALANCE CARD */}

          <Reveal delay={150}>
            <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-[#102d59] rounded-2xl p-6 shadow-xl shadow-blue-950/30 h-full hover:-translate-y-2 transition duration-500">
              <div className="absolute -right-12 -top-12 w-48 h-48 bg-white/10 rounded-full blur-2xl animate-pulse" />
              <div className="absolute -left-10 -bottom-16 w-48 h-48 bg-cyan-300/10 rounded-full blur-2xl" />

              <div className="relative z-10">
                <div className="flex justify-between items-center mb-8">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-white/15">
                      <Wallet size={20} />
                    </div>

                    <span className="text-sm font-medium text-blue-100">
                      Available Balance
                    </span>
                  </div>

                  <Eye size={20} className="text-blue-100" />
                </div>

                <p className="text-blue-100 text-sm mb-2">
                  Your total balance
                </p>

                <h2 className="text-3xl sm:text-4xl font-bold mb-3">
                  <CountUp value={balance} />
                </h2>

                <div className="flex items-center gap-2 text-xs text-blue-100 mb-8">
                  <TrendingUp size={15} />
                  Your income minus expenses
                </div>

                <div className="border-t border-white/20 pt-5 grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-blue-100 text-xs mb-1">
                      Income
                    </p>
                    <p className="font-semibold">
                      {formatCurrency(income)}
                    </p>
                  </div>

                  <div>
                    <p className="text-blue-100 text-xs mb-1">
                      Expenses
                    </p>
                    <p className="font-semibold">
                      {formatCurrency(expenses)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        {/* BUDGET AND SAVINGS */}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-7">

          {/* BUDGET */}

          <Reveal>
            <div className="bg-[#0c203b] border border-white/10 rounded-2xl p-5 sm:p-6 h-full hover:border-blue-400/30 transition duration-500">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="font-bold text-lg">
                    Monthly Budget
                  </h2>
                  <p className="text-gray-400 text-xs mt-1">
                    Track your monthly spending
                  </p>
                </div>

                <Link
                  to="/budget"
                  className="text-blue-400 text-sm flex items-center gap-1 hover:text-blue-300 transition"
                >
                  View All <ChevronRight size={16} />
                </Link>
              </div>

              <div className="flex justify-between items-center bg-[#172d49] rounded-xl p-4 mb-6 gap-3">
                <div>
                  <p className="text-gray-400 text-xs mb-1">
                    Total Budget
                  </p>
                  <h3 className="text-xl font-bold">
                    {formatCurrency(totalBudget)}
                  </h3>
                </div>

                <div>
                  <p className="text-gray-400 text-xs mb-1">
                    Total Spent
                  </p>
                  <h3 className="text-xl font-bold text-blue-400">
                    {formatCurrency(totalSpent)}
                  </h3>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-300">
                    Overall budget usage
                  </span>
                  <span className="text-xs text-gray-400">
                    {budgetProgress.toFixed(0)}%
                  </span>
                </div>

                <ProgressBar
                  progress={budgetProgress}
                  color="bg-blue-500"
                  height="h-3"
                />

                <div className="flex justify-between text-xs text-gray-500 mt-3">
                  <span>
                    {formatCurrency(totalSpent)} spent
                  </span>
                  <span>
                    {formatCurrency(remainingBudget)} remaining
                  </span>
                </div>
              </div>

              {totalBudget === 0 && (
                <p className="text-gray-500 text-xs mt-5">
                  No budget added yet. Create your first monthly budget.
                </p>
              )}
            </div>
          </Reveal>

          {/* SAVINGS */}

          <Reveal delay={150}>
            <div className="bg-[#0c203b] border border-white/10 rounded-2xl p-5 sm:p-6 h-full hover:border-purple-400/30 transition duration-500">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="font-bold text-lg">
                    Savings Goals
                  </h2>
                  <p className="text-gray-400 text-xs mt-1">
                    Keep moving towards your goals
                  </p>
                </div>

                <Link
                  to="/savings"
                  className="text-blue-400 text-sm flex items-center gap-1 hover:text-blue-300 transition"
                >
                  View All <ChevronRight size={16} />
                </Link>
              </div>

              <div className="flex items-center gap-4 bg-[#172d49] rounded-xl p-4 mb-5">
                <div className="w-12 h-12 rounded-xl bg-purple-500/15 flex items-center justify-center">
                  <Target size={24} className="text-purple-400" />
                </div>

                <div className="flex-1">
                  <h3 className="font-semibold text-sm">
                    Your Savings
                  </h3>
                  <p className="text-gray-400 text-xs mt-1">
                    Total savings target: {formatCurrency(totalTarget)}
                  </p>
                </div>

                <span className="text-green-400 text-xs font-semibold">
                  {savingsProgress.toFixed(0)}%
                </span>
              </div>

              <div className="mb-5">
                <div className="flex justify-between text-sm mb-3">
                  <span className="text-gray-400">
                    Saved Amount
                  </span>
                  <span className="font-semibold">
                    {formatCurrency(totalSaved)}
                  </span>
                </div>

                <ProgressBar
                  progress={savingsProgress}
                  color="bg-gradient-to-r from-purple-500 to-blue-500"
                  height="h-3"
                />

                <div className="flex justify-between text-xs text-gray-500 mt-2">
                  <span>
                    {formatCurrency(totalSaved)} saved
                  </span>
                  <span>
                    {formatCurrency(Math.max(0, totalTarget - totalSaved))} remaining
                  </span>
                </div>
              </div>

              <div className="border-t border-white/10 pt-5 flex justify-between items-center">
                <div>
                  <p className="text-gray-400 text-xs">
                    Savings Status
                  </p>
                  <p className="text-green-400 font-semibold mt-1">
                    {totalSaved > 0 ? "Keep it up!" : "Start Saving"}
                  </p>
                </div>

                <Link
                  to="/savings"
                  className="bg-blue-500/15 text-blue-400 px-4 py-2 rounded-lg text-sm hover:bg-blue-500/25 transition"
                >
                  Add Savings
                </Link>
              </div>
            </div>
          </Reveal>
        </div>

        {/* RECENT TRANSACTIONS */}

        <Reveal>
          <div className="bg-[#0c203b] border border-white/10 rounded-2xl p-5 sm:p-6 mb-7">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-lg font-bold">
                  Recent Transactions
                </h2>
                <p className="text-gray-400 text-xs mt-1">
                  Your latest income and expenses
                </p>
              </div>

              <Link
                to="/reports"
                className="text-blue-400 text-sm flex items-center gap-1 hover:text-blue-300"
              >
                View All Transactions
                <ChevronRight size={16} />
              </Link>
            </div>

            <div className="space-y-2">
              {transactions.length > 0 ? (
                transactions.map((item, index) => {
                  const categoryName =
                    typeof item.category === "object"
                      ? item.category?.name
                      : item.category;

                  const Icon = getTransactionIcon(
                    categoryName || item.title || ""
                  );

                  const isIncome = item.type === "income";
                  const amount = Number(item.amount || 0);

                  return (
                    <div
                      key={item._id || item.id || index}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl hover:bg-[#172d49] transition duration-300 hover:translate-x-1"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center ${
                            isIncome
                              ? "bg-green-500/15 text-green-400"
                              : "bg-red-500/15 text-red-400"
                          }`}
                        >
                          <Icon size={20} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold truncate">
                            {item.title || "Transaction"}
                          </h3>

                          <p className="text-gray-500 text-xs mt-1">
                            {categoryName || "Other"} · {formatDate(item.date)}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`text-sm font-semibold whitespace-nowrap ${
                          isIncome
                            ? "text-green-400"
                            : "text-red-400"
                        }`}
                      >
                        {isIncome ? "+" : "-"}
                        {formatCurrency(Math.abs(amount))}
                      </span>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-10">
                  <Wallet
                    size={35}
                    className="text-gray-600 mx-auto mb-3"
                  />
                  <p className="text-gray-300 text-sm font-medium">
                    No transactions yet
                  </p>
                  <p className="text-gray-500 text-xs mt-1">
                    Your recent income and expenses will appear here.
                  </p>
                </div>
              )}
            </div>
          </div>
        </Reveal>

        {/* QUICK ACTIONS */}

        <Reveal>
          <div className="mb-8">
            <h2 className="text-lg font-bold mb-4">
              Quick Actions
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <Link
                to="/income"
                className="group bg-[#0c203b] border border-white/10 rounded-2xl p-5 hover:border-green-400/40 hover:-translate-y-2 hover:shadow-xl hover:shadow-green-950/20 transition duration-300"
              >
                <div className="w-11 h-11 rounded-xl bg-green-500/15 text-green-400 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-6 transition duration-300">
                  <TrendingUp size={22} />
                </div>
                <h3 className="font-semibold text-sm">
                  Add Income
                </h3>
                <p className="text-gray-500 text-xs mt-1">
                  Record your income
                </p>
              </Link>

              <Link
                to="/expense"
                className="group bg-[#0c203b] border border-white/10 rounded-2xl p-5 hover:border-red-400/40 hover:-translate-y-2 hover:shadow-xl hover:shadow-red-950/20 transition duration-300"
              >
                <div className="w-11 h-11 rounded-xl bg-red-500/15 text-red-400 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-6 transition duration-300">
                  <TrendingDown size={22} />
                </div>
                <h3 className="font-semibold text-sm">
                  Add Expense
                </h3>
                <p className="text-gray-500 text-xs mt-1">
                  Track your spending
                </p>
              </Link>

              <Link
                to="/budget"
                className="group bg-[#0c203b] border border-white/10 rounded-2xl p-5 hover:border-blue-400/40 hover:-translate-y-2 hover:shadow-xl hover:shadow-blue-950/20 transition duration-300"
              >
                <div className="w-11 h-11 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-6 transition duration-300">
                  <Target size={22} />
                </div>
                <h3 className="font-semibold text-sm">
                  Set Budget
                </h3>
                <p className="text-gray-500 text-xs mt-1">
                  Plan your budget
                </p>
              </Link>

              <Link
                to="/reports"
                className="group bg-[#0c203b] border border-white/10 rounded-2xl p-5 hover:border-purple-400/40 hover:-translate-y-2 hover:shadow-xl hover:shadow-purple-950/20 transition duration-300"
              >
                <div className="w-11 h-11 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-6 transition duration-300">
                  <ChartNoAxesCombined size={22} />
                </div>
                <h3 className="font-semibold text-sm">
                  View Reports
                </h3>
                <p className="text-gray-500 text-xs mt-1">
                  Analyze your money
                </p>
              </Link>
            </div>
          </div>
        </Reveal>
      </main>

      {/* CHART ANIMATION */}

      <style>{`
        @keyframes barGrow {
          from {
            transform: scaleY(0);
            opacity: 0.3;
          }
          to {
            transform: scaleY(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
