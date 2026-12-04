
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";

import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  ArrowLeft,
  CalendarDays,
  Download,
  FileText,
  ChartNoAxesCombined,
  Receipt,
  ShoppingBag,
  Home,
  Car,
  HeartPulse,
  GraduationCap,
  Utensils,
  Zap,
  Plane,
  Film,
  CircleDollarSign,
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
  PieChart,
  Activity,
  CreditCard,
  CheckCircle2,
  Filter,
  Sparkles,
  AlertCircle,
} from "lucide-react";

import { getClientTransactions } from "../services/api";

// ===============================
// HELPERS
// ===============================

const currentMonth = new Date().toISOString().slice(0, 7);

const currency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const formatDate = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatMonth = (month) => {
  if (!month) return "";

  return new Date(`${month}-01T00:00:00`).toLocaleDateString(
    "en-IN",
    {
      month: "long",
      year: "numeric",
    }
  );
};

const categoryColors = [
  "#3b82f6",
  "#8b5cf6",
  "#06b6d4",
  "#f59e0b",
  "#ec4899",
  "#10b981",
  "#ef4444",
  "#6366f1",
];

// ===============================
// COUNT UP ANIMATION
// ===============================

const AnimatedNumber = ({
  value = 0,
  formatter,
  decimals = 0,
  duration = 1400,
}) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const target = Number(value) || 0;
    let startTime = null;
    let frameId;

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;

      const progress = Math.min(
        (timestamp - startTime) / duration,
        1
      );

      const easeOut = 1 - Math.pow(1 - progress, 4);

      setDisplayValue(target * easeOut);

      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      }
    };

    frameId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frameId);
  }, [value, duration]);

  const finalValue =
    decimals > 0
      ? Number(displayValue.toFixed(decimals))
      : Math.round(displayValue);

  return (
    <>
      {formatter
        ? formatter(finalValue)
        : finalValue.toLocaleString("en-IN")}
    </>
  );
};

// ===============================
// SCROLL PROGRESS
// ===============================

const ScrollProgress = ({
  value,
  color = "bg-gradient-to-r from-blue-500 to-cyan-400",
  height = "h-2",
  barStyle = {},
}) => {
  const progressRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  const safeValue = Math.max(
    0,
    Math.min(Number(value) || 0, 100)
  );

  useEffect(() => {
    const element = progressRef.current;

    if (!element) return;

    if (!("IntersectionObserver" in window)) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={progressRef}
      className={`w-full ${height} rounded-full bg-[#172d49] overflow-hidden`}
    >
      <div
        className={`h-full rounded-full ${color} report-progress-fill`}
        style={{
          width: isVisible ? `${safeValue}%` : "0%",
          ...barStyle,
        }}
      />
    </div>
  );
};

// ===============================
// CATEGORY ICON
// ===============================

const getCategoryIcon = (category) => {
  const name =
    typeof category === "string"
      ? category.toLowerCase()
      : category?.name?.toLowerCase() || "";

  if (name.includes("salary")) return Wallet;
  if (name.includes("freelance")) return CreditCard;
  if (name.includes("investment")) return TrendingUp;
  if (name.includes("food") || name.includes("grocery")) return Utensils;
  if (name.includes("housing") || name.includes("home")) return Home;
  if (name.includes("transport")) return Car;
  if (name.includes("shopping")) return ShoppingBag;
  if (name.includes("health")) return HeartPulse;
  if (name.includes("education")) return GraduationCap;
  if (name.includes("entertainment")) return Film;
  if (name.includes("bill") || name.includes("utilit")) return Zap;
  if (name.includes("travel")) return Plane;

  return Receipt;
};

// ===============================
// COMPONENT
// ===============================

const Reports = () => {
  const [transactions, setTransactions] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [activeFilter, setActiveFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ===============================
  // FETCH TRANSACTIONS FROM DATABASE
  // ===============================

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getClientTransactions();

      const transactionList = response.transactions || [];

      const formattedTransactions = transactionList.map((item) => ({
        id: item._id,
        title: item.title || "Untitled Transaction",

        category:
          typeof item.category === "object"
            ? item.category?.name || "Other"
            : item.category || "Other",

        type:
          String(item.type || "").toLowerCase() === "income"
            ? "Income"
            : "Expense",

        amount: Number(item.amount) || 0,

        date: item.date
          ? String(item.date).slice(0, 10)
          : "",

        payment:
          item.paymentMethod || "Not specified",
      }));

      setTransactions(formattedTransactions);
    } catch (err) {
      setError(err.message || "Failed to load transactions.");
    } finally {
      setLoading(false);
    }
  };

  // ===============================
  // FILTER BY MONTH
  // ===============================

  const filteredTransactions = useMemo(() => {
    return transactions.filter(
      (item) => item.date.slice(0, 7) === selectedMonth
    );
  }, [transactions, selectedMonth]);

  const incomeTransactions = filteredTransactions.filter(
    (item) => item.type === "Income"
  );

  const expenseTransactions = filteredTransactions.filter(
    (item) => item.type === "Expense"
  );

  // ===============================
  // SUMMARY CALCULATIONS
  // ===============================

  const totalIncome = incomeTransactions.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  const totalExpenses = expenseTransactions.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  const netSavings = totalIncome - totalExpenses;

  const savingsRate =
    totalIncome > 0
      ? (netSavings / totalIncome) * 100
      : 0;

  const averageExpense =
    expenseTransactions.length > 0
      ? totalExpenses / expenseTransactions.length
      : 0;

  const highestExpense =
    expenseTransactions.length > 0
      ? Math.max(...expenseTransactions.map((item) => item.amount))
      : 0;

  // ===============================
  // LAST 6 MONTHS CHART DATA
  // ===============================

  const monthlyData = useMemo(() => {
    const result = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date(
        Number(selectedMonth.slice(0, 4)),
        Number(selectedMonth.slice(5, 7)) - 1 - i,
        1
      );

      const month = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`;

      const monthTransactions = transactions.filter(
        (item) => item.date.slice(0, 7) === month
      );

      result.push({
        month: date.toLocaleDateString("en-IN", {
          month: "short",
        }),

        income: monthTransactions
          .filter((item) => item.type === "Income")
          .reduce((sum, item) => sum + item.amount, 0),

        expense: monthTransactions
          .filter((item) => item.type === "Expense")
          .reduce((sum, item) => sum + item.amount, 0),
      });
    }

    return result;
  }, [selectedMonth, transactions]);

  const maxChartValue = Math.max(
    ...monthlyData.map((item) =>
      Math.max(item.income, item.expense)
    ),
    1
  );

  // ===============================
  // CATEGORY BREAKDOWN
  // ===============================

  const categoryData = useMemo(() => {
    const grouped = {};

    expenseTransactions.forEach((item) => {
      grouped[item.category] =
        (grouped[item.category] || 0) + item.amount;
    });

    return Object.entries(grouped)
      .map(([category, amount], index) => ({
        category,
        amount,

        percentage:
          totalExpenses > 0
            ? (amount / totalExpenses) * 100
            : 0,

        color: categoryColors[index % categoryColors.length],
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [expenseTransactions, totalExpenses]);

  // ===============================
  // TRANSACTION FILTER
  // ===============================

  const displayedTransactions =
    activeFilter === "All"
      ? filteredTransactions
      : filteredTransactions.filter(
        (item) => item.type === activeFilter
      );

  // ===============================
  // CSV DOWNLOAD
  // ===============================

  const downloadCSV = () => {
    if (displayedTransactions.length === 0) {
      alert("No transactions available to download.");
      return;
    }

    const headers = [
      "Title",
      "Category",
      "Type",
      "Amount",
      "Date",
      "Payment Method",
    ];

    const rows = displayedTransactions.map((item) => [
      item.title,
      item.category,
      item.type,
      item.amount,
      item.date,
      item.payment,
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) =>
        row
          .map((value) =>
            `"${String(value).replace(/"/g, '""')}"`
          )
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `MoneyTrack-Report-${selectedMonth}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // ===============================
  // UI
  // ===============================

  return (
    <div className="min-h-screen bg-[#061326] text-white overflow-hidden">

      <style>{`
        @keyframes reportFade {
          from {
            opacity: 0;
            transform: translateY(25px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes reportScale {
          from {
            opacity: 0;
            transform: scale(0.94);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes reportGrow {
          from {
            height: 0%;
            opacity: 0.3;
          }
          to {
            height: var(--bar-height);
            opacity: 1;
          }
        }

        .report-fade {
          animation: reportFade 0.7s ease both;
        }

        .report-scale {
          animation: reportScale 0.65s ease both;
        }

        .report-card {
          position: relative;
          overflow: hidden;
          transition: transform 0.4s ease,
                      border-color 0.4s ease,
                      box-shadow 0.4s ease;
        }

        .report-card::before {
          content: "";
          position: absolute;
          top: 0;
          left: -120%;
          width: 70%;
          height: 100%;
          background: linear-gradient(
            110deg,
            transparent,
            rgba(96, 165, 250, 0.08),
            transparent
          );
          transform: skewX(-20deg);
          transition: left 0.7s ease;
          pointer-events: none;
        }

        .report-card:hover::before {
          left: 150%;
        }

        .report-card:hover {
          transform: translateY(-8px) scale(1.015);
          border-color: rgba(59, 130, 246, 0.65);
          box-shadow: 0 15px 35px rgba(0,0,0,0.3);
        }

        .report-icon {
          transition: transform 0.4s ease;
        }

        .report-card:hover .report-icon {
          transform: scale(1.15) rotate(-8deg);
        }

        .report-progress-fill {
          transition: width 1.5s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .report-chart-bar {
          height: var(--bar-height);
          animation: reportGrow 1.3s cubic-bezier(0.22, 1, 0.36, 1) both;
          transform-origin: bottom;
          transition: filter 0.3s ease, transform 0.3s ease;
        }

        .report-chart-bar:hover {
          filter: brightness(1.25);
          transform: scaleX(1.12);
        }

        .report-button {
          transition: all 0.3s ease;
        }

        .report-button:hover {
          transform: translateY(-3px);
        }

        .report-button:active {
          transform: scale(0.96);
        }

        .report-scroll::-webkit-scrollbar {
          height: 5px;
          width: 5px;
        }

        .report-scroll::-webkit-scrollbar-thumb {
          background: #29415f;
          border-radius: 10px;
        }

        @media (prefers-reduced-motion: reduce) {
          .report-fade,
          .report-scale,
          .report-chart-bar {
            animation: none !important;
          }

          .report-card,
          .report-icon,
          .report-progress-fill,
          .report-button {
            transition: none !important;
          }
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* HEADER */}

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-8 report-fade">

          <div>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 text-gray-400 hover:text-blue-400 text-sm mb-4 transition"
            >
              <ArrowLeft size={17} />
              Back to Dashboard
            </Link>

            <div className="flex items-center gap-3">
              <div className="report-icon p-3 rounded-2xl bg-blue-500/15 text-blue-400">
                <ChartNoAxesCombined size={28} />
              </div>

              <div>
                <h1 className="text-3xl md:text-4xl font-bold">
                  Financial Reports
                </h1>

                <p className="text-gray-400 mt-1">
                  Understand your money with detailed financial insights.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2 bg-[#0c203b] border border-[#1c3554] rounded-xl px-4 py-3">
              <CalendarDays className="text-blue-400" size={19} />

              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="bg-transparent text-white outline-none cursor-pointer"
              />
            </div>

            <button
              onClick={downloadCSV}
              disabled={loading}
              className="report-button flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 font-semibold shadow-lg shadow-blue-500/20 disabled:opacity-50"
            >
              <Download size={18} />
              Export CSV
            </button>
          </div>
        </div>

        {/* LOADING */}

        {loading && (
          <div className="mb-6 bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 text-blue-300">
            Loading your financial reports...
          </div>
        )}

        {/* ERROR */}

        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-center justify-between gap-3 text-red-400">
            <div className="flex items-center gap-2">
              <AlertCircle size={19} />
              {error}
            </div>

            <button
              onClick={fetchTransactions}
              className="underline text-sm"
            >
              Retry
            </button>
          </div>
        )}

        {/* REPORT MONTH */}

        <div className="flex items-center gap-2 text-gray-400 text-sm mb-6 report-fade">
          <Activity size={17} className="text-blue-400" />

          Showing financial report for

          <span className="text-white font-semibold">
            {formatMonth(selectedMonth)}
          </span>
        </div>

        {/* SUMMARY CARDS */}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

          <div className="report-card report-scale bg-[#0c203b] border border-[#1c3554] rounded-2xl p-5">
            <div className="flex justify-between items-center mb-5">
              <div className="report-icon p-3 rounded-xl bg-green-500/15 text-green-400">
                <TrendingUp size={23} />
              </div>

              <ArrowUpRight className="text-green-400" size={22} />
            </div>

            <p className="text-gray-400 text-sm">Total Income</p>

            <h2 className="text-2xl font-bold mt-2">
              <AnimatedNumber value={totalIncome} formatter={currency} />
            </h2>

            <p className="text-gray-500 text-xs mt-2">
              {incomeTransactions.length} income transactions
            </p>
          </div>

          <div className="report-card report-scale bg-[#0c203b] border border-[#1c3554] rounded-2xl p-5">
            <div className="flex justify-between items-center mb-5">
              <div className="report-icon p-3 rounded-xl bg-red-500/15 text-red-400">
                <TrendingDown size={23} />
              </div>

              <ArrowDownRight className="text-red-400" size={22} />
            </div>

            <p className="text-gray-400 text-sm">Total Expenses</p>

            <h2 className="text-2xl font-bold mt-2">
              <AnimatedNumber value={totalExpenses} formatter={currency} />
            </h2>

            <p className="text-gray-500 text-xs mt-2">
              {expenseTransactions.length} expense transactions
            </p>
          </div>

          <div className="report-card report-scale bg-[#0c203b] border border-[#1c3554] rounded-2xl p-5">
            <div className="flex justify-between items-center mb-5">
              <div className="report-icon p-3 rounded-xl bg-blue-500/15 text-blue-400">
                <PiggyBank size={23} />
              </div>

              <ArrowUpRight className="text-blue-400" size={22} />
            </div>

            <p className="text-gray-400 text-sm">Net Savings</p>

            <h2 className={`text-2xl font-bold mt-2 ${netSavings < 0 ? "text-red-400" : ""
              }`}>
              <AnimatedNumber value={netSavings} formatter={currency} />
            </h2>

            <p className="text-gray-500 text-xs mt-2">
              Income minus expenses
            </p>
          </div>

          <div className="report-card report-scale bg-[#0c203b] border border-[#1c3554] rounded-2xl p-5">
            <div className="flex justify-between items-center mb-5">
              <div className="report-icon p-3 rounded-xl bg-purple-500/15 text-purple-400">
                <CircleDollarSign size={23} />
              </div>

              <span className="text-xs text-purple-400 bg-purple-400/10 px-3 py-1 rounded-full">
                Rate
              </span>
            </div>

            <p className="text-gray-400 text-sm">Savings Rate</p>

            <h2 className="text-2xl font-bold mt-2">
              <AnimatedNumber
                value={savingsRate}
                decimals={1}
                formatter={(number) => `${number.toFixed(1)}%`}
              />
            </h2>

            <p className="text-gray-500 text-xs mt-2">
              Percentage of income saved
            </p>
          </div>
        </div>

        {/* CHARTS */}

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">

          {/* MONTHLY BAR CHART */}

          <div className="xl:col-span-2 bg-[#0c203b] border border-[#1c3554] rounded-2xl p-6 report-fade">

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-7">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <BarChart3 size={21} className="text-blue-400" />
                  Income vs Expenses
                </h2>

                <p className="text-gray-400 text-sm mt-1">
                  Monthly comparison for the last 6 months.
                </p>
              </div>

              <div className="flex items-center gap-4 text-xs">
                <span className="flex items-center gap-2 text-gray-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                  Income
                </span>

                <span className="flex items-center gap-2 text-gray-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-orange-400" />
                  Expense
                </span>
              </div>
            </div>

            <div className="h-64 flex items-end justify-between gap-3 sm:gap-5 border-b border-l border-[#29415f] pl-3 pb-0">

              {monthlyData.map((item, index) => {
                const incomeHeight =
                  (item.income / maxChartValue) * 100;

                const expenseHeight =
                  (item.expense / maxChartValue) * 100;

                return (
                  <div
                    key={`${selectedMonth}-${item.month}-${index}`}
                    className="flex-1 h-full flex flex-col justify-end items-center"
                  >
                    <div className="w-full flex justify-center items-end gap-1 sm:gap-2 h-full">

                      <div
                        className="report-chart-bar w-3 sm:w-6 rounded-t-md bg-blue-500 hover:bg-blue-400 cursor-pointer"
                        style={{
                          "--bar-height": `${Math.max(
                            incomeHeight,
                            item.income > 0 ? 3 : 0
                          )}%`,
                        }}
                        title={`Income: ${currency(item.income)}`}
                      />

                      <div
                        className="report-chart-bar w-3 sm:w-6 rounded-t-md bg-orange-400 hover:bg-orange-300 cursor-pointer"
                        style={{
                          "--bar-height": `${Math.max(
                            expenseHeight,
                            item.expense > 0 ? 3 : 0
                          )}%`,
                        }}
                        title={`Expense: ${currency(item.expense)}`}
                      />
                    </div>

                    <span className="text-xs text-gray-400 mt-3 -mb-6">
                      {item.month}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-12 p-4 rounded-xl bg-[#172d49] border border-[#29415f] flex items-center gap-3">
              <Sparkles size={20} className="text-yellow-400 shrink-0" />

              <p className="text-sm text-gray-300">
                Compare your monthly income and expenses to understand
                your spending habits and improve your savings.
              </p>
            </div>
          </div>

          {/* EXPENSE CATEGORY */}

          <div className="bg-[#0c203b] border border-[#1c3554] rounded-2xl p-6 report-fade">

            <div className="flex items-center gap-2 mb-1">
              <PieChart size={21} className="text-purple-400" />

              <h2 className="text-xl font-bold">
                Expense Breakdown
              </h2>
            </div>

            <p className="text-gray-400 text-sm mb-6">
              Category-wise spending.
            </p>

            {categoryData.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <Receipt size={35} className="mx-auto mb-3 opacity-50" />
                No expense data found.
              </div>
            ) : (
              <>
                <div
                  className="w-44 h-44 rounded-full mx-auto flex items-center justify-center relative"
                  style={{
                    background: `conic-gradient(${categoryData
                      .map((item, index) => {
                        const previous = categoryData
                          .slice(0, index)
                          .reduce(
                            (sum, value) => sum + value.percentage,
                            0
                          );

                        return `${item.color} ${previous}% ${previous + item.percentage
                          }%`;
                      })
                      .join(", ")})`,
                  }}
                >
                  <div className="w-28 h-28 rounded-full bg-[#0c203b] flex flex-col items-center justify-center">
                    <span className="text-xs text-gray-400">
                      Total Spent
                    </span>

                    <span className="font-bold text-lg">
                      <AnimatedNumber
                        value={totalExpenses}
                        formatter={currency}
                      />
                    </span>
                  </div>
                </div>

                <div className="space-y-4 mt-7">
                  {categoryData.map((item) => (
                    <div key={item.category}>
                      <div className="flex items-center justify-between gap-2 text-sm mb-2">
                        <span className="text-gray-300 truncate">
                          {item.category}
                        </span>

                        <span className="text-white font-semibold shrink-0">
                          <AnimatedNumber
                            value={item.amount}
                            formatter={currency}
                          />
                        </span>
                      </div>

                      <ScrollProgress
                        value={item.percentage}
                        height="h-2"
                        color=""
                        barStyle={{
                          backgroundColor: item.color,
                        }}
                      />

                      <p className="text-xs text-gray-500 mt-1 text-right">
                        {item.percentage.toFixed(1)}%
                      </p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* FINANCIAL INSIGHTS */}

        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-5">
            Financial Insights
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

            <div className="report-card bg-[#0c203b] border border-[#1c3554] rounded-2xl p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="report-icon p-3 rounded-xl bg-cyan-500/10 text-cyan-400">
                  <Receipt size={22} />
                </div>

                <h3 className="font-semibold">Average Expense</h3>
              </div>

              <h2 className="text-2xl font-bold">
                <AnimatedNumber
                  value={averageExpense}
                  formatter={currency}
                />
              </h2>

              <p className="text-gray-400 text-sm mt-2">
                Average amount per expense transaction.
              </p>
            </div>

            <div className="report-card bg-[#0c203b] border border-[#1c3554] rounded-2xl p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="report-icon p-3 rounded-xl bg-red-500/10 text-red-400">
                  <TrendingDown size={22} />
                </div>

                <h3 className="font-semibold">Highest Expense</h3>
              </div>

              <h2 className="text-2xl font-bold">
                <AnimatedNumber
                  value={highestExpense}
                  formatter={currency}
                />
              </h2>

              <p className="text-gray-400 text-sm mt-2">
                Your largest expense this month.
              </p>
            </div>

            <div className="report-card bg-[#0c203b] border border-[#1c3554] rounded-2xl p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="report-icon p-3 rounded-xl bg-green-500/10 text-green-400">
                  <CheckCircle2 size={22} />
                </div>

                <h3 className="font-semibold">Savings Performance</h3>
              </div>

              <h2 className="text-2xl font-bold">
                {savingsRate >= 20
                  ? "Excellent"
                  : savingsRate >= 10
                    ? "Good"
                    : savingsRate >= 0
                      ? "Needs Focus"
                      : "Overspending"}
              </h2>

              <p className="text-gray-400 text-sm mt-2">
                {savingsRate >= 20
                  ? "You are maintaining a healthy savings rate."
                  : savingsRate >= 0
                    ? "Try to reduce expenses and save more."
                    : "Your expenses are higher than your income."}
              </p>
            </div>
          </div>
        </div>

        {/* TRANSACTION TABLE */}

        <div className="bg-[#0c203b] border border-[#1c3554] rounded-2xl overflow-hidden mb-8 report-fade">

          <div className="p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-[#1c3554]">

            <div>
              <h2 className="text-xl font-bold flex items-center gap-2">
                <FileText size={21} className="text-blue-400" />
                Transaction Report
              </h2>

              <p className="text-gray-400 text-sm mt-1">
                Complete list of your monthly transactions.
              </p>
            </div>

            <div className="flex items-center gap-2 bg-[#172d49] border border-[#29415f] rounded-xl px-3 py-2">
              <Filter size={17} className="text-blue-400" />

              <select
                value={activeFilter}
                onChange={(e) => setActiveFilter(e.target.value)}
                className="bg-[#172d49] text-white outline-none text-sm cursor-pointer"
              >
                <option value="All" className="bg-[#0c203b] text-white">
                  All Transactions
                </option>

                <option value="Income" className="bg-[#0c203b] text-white">
                  Income Only
                </option>

                <option value="Expense" className="bg-[#0c203b] text-white">
                  Expenses Only
                </option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto report-scroll">
            <table className="w-full min-w-[750px] text-left">

              <thead className="bg-[#10243d]">
                <tr className="text-gray-400 text-sm">
                  <th className="px-6 py-4 font-medium">Transaction</th>
                  <th className="px-6 py-4 font-medium">Category</th>
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 font-medium">Payment</th>
                  <th className="px-6 py-4 font-medium">Type</th>
                  <th className="px-6 py-4 font-medium text-right">Amount</th>
                </tr>
              </thead>

              <tbody>
                {displayedTransactions.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="text-center py-12 text-gray-400"
                    >
                      No transactions found for this month.
                    </td>
                  </tr>
                ) : (
                  displayedTransactions.map((item) => {
                    const Icon = getCategoryIcon(item.category);

                    return (
                      <tr
                        key={item.id}
                        className="border-t border-[#1c3554] hover:bg-[#10243d]/70 transition"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="report-icon p-2 rounded-lg bg-[#172d49] text-blue-400">
                              <Icon size={18} />
                            </div>

                            <span className="font-medium text-white">
                              {item.title}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-gray-400 text-sm">
                          {item.category}
                        </td>

                        <td className="px-6 py-4 text-gray-400 text-sm">
                          {formatDate(item.date)}
                        </td>

                        <td className="px-6 py-4 text-gray-400 text-sm">
                          {item.payment}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs ${item.type === "Income"
                                ? "text-green-400 bg-green-400/10"
                                : "text-red-400 bg-red-400/10"
                              }`}
                          >
                            {item.type}
                          </span>
                        </td>

                        <td
                          className={`px-6 py-4 text-right font-semibold ${item.type === "Income"
                              ? "text-green-400"
                              : "text-red-400"
                            }`}
                        >
                          {item.type === "Income" ? "+" : "-"}
                          {currency(item.amount)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="p-4 border-t border-[#1c3554] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm">
            <span className="text-gray-400">
              Showing {displayedTransactions.length} transactions
            </span>

            <button
              onClick={downloadCSV}
              className="report-button flex items-center gap-2 text-blue-400 hover:text-blue-300"
            >
              <Download size={16} />
              Download this report
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Reports;
