
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import {
  Wallet,
  Target,
  TrendingDown,
  Plus,
  ArrowLeft,
  ArrowUpRight,
  ArrowDownRight,
  CalendarDays,
  ShoppingBag,
  Home,
  Car,
  HeartPulse,
  GraduationCap,
  IndianRupee,
  CheckCircle2,
  X,
  Sparkles,
  Clock,
  CircleDollarSign,
  Trash2,
  Utensils,
  Zap,
  Plane,
  Film,
  Pencil,
  AlertTriangle,
  PiggyBank,
  Receipt,
} from "lucide-react";

import {
  getBudgets,
  addBudget,
  updateBudget,
  deleteBudget as deleteBudgetAPI,
  getActiveCategories,
} from "../services/api";

const currentMonth = new Date().toISOString().slice(0, 7);

const currency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

// COUNT UP ANIMATION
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

// SCROLL PROGRESS
const ScrollProgress = ({
  value,
  color = "bg-gradient-to-r from-blue-500 to-cyan-400",
  height = "h-3",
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
      className={`w-full ${height} rounded-full bg-[#07182e] overflow-hidden`}
    >
      <div
        className={`h-full rounded-full ${color} budget-progress-fill`}
        style={{
          width: isVisible ? `${safeValue}%` : "0%",
        }}
      />
    </div>
  );
};

// CATEGORY ICON
const getCategoryIcon = (category) => {
  const name = category?.toLowerCase() || "";

  if (name.includes("food") || name.includes("grocery")) return Utensils;
  if (name.includes("housing") || name.includes("home")) return Home;
  if (name.includes("transport") || name.includes("vehicle")) return Car;
  if (name.includes("shopping")) return ShoppingBag;
  if (name.includes("health")) return HeartPulse;
  if (name.includes("education")) return GraduationCap;
  if (name.includes("entertainment")) return Film;
  if (name.includes("bill") || name.includes("utilit")) return Zap;
  if (name.includes("travel")) return Plane;

  return Receipt;
};

// CATEGORY COLOR
const getCategoryColor = (category) => {
  const name = category?.toLowerCase() || "";

  if (name.includes("food") || name.includes("grocery"))
    return "text-cyan-400 bg-cyan-400/10";

  if (name.includes("housing") || name.includes("home"))
    return "text-blue-400 bg-blue-400/10";

  if (name.includes("transport"))
    return "text-sky-400 bg-sky-400/10";

  if (name.includes("shopping"))
    return "text-indigo-400 bg-indigo-400/10";

  if (name.includes("health"))
    return "text-rose-400 bg-rose-400/10";

  if (name.includes("education"))
    return "text-violet-400 bg-violet-400/10";

  if (name.includes("entertainment"))
    return "text-purple-400 bg-purple-400/10";

  if (name.includes("bill"))
    return "text-orange-400 bg-orange-400/10";

  if (name.includes("travel"))
    return "text-teal-400 bg-teal-400/10";

  return "text-slate-300 bg-slate-400/10";
};

const Budget = () => {
  const [budgets, setBudgets] = useState([]);
  const [categoriesList, setCategoriesList] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    category: "",
    amount: "",
    month: currentMonth,
    description: "",
  });

  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // FETCH BUDGETS AND CATEGORIES
  useEffect(() => {
    fetchBudgetData();
  }, []);

  const fetchBudgetData = async () => {
    try {
      setLoading(true);
      setError("");

      const [budgetResponse, categoryResponse] = await Promise.all([
        getBudgets(),
        getActiveCategories(),
      ]);

      const budgetItems = budgetResponse.budgets || [];
      const categoryItems = categoryResponse.categories || [];

      setCategoriesList(categoryItems);

      const formattedBudgets = budgetItems.map((item) => {
        const month = String(item.month).padStart(2, "0");

        return {
          id: item._id,
          category: item.categoryId?.name || "Other",
          categoryId:
            item.categoryId?._id || item.categoryId,
          amount: Number(item.amount) || 0,
          spent: Number(item.spentAmount) || 0,
          month: `${item.year}-${month}`,
          description: item.title || "",
          status: item.status,
        };
      });

      setBudgets(formattedBudgets);
    } catch (err) {
      setError(err.message || "Failed to load budgets.");
    } finally {
      setLoading(false);
    }
  };

  // FILTER BUDGETS
  const filteredBudgets = budgets.filter(
    (budget) => budget.month === selectedMonth
  );

  // TOTAL CALCULATIONS
  const totalBudget = filteredBudgets.reduce(
    (total, budget) => total + budget.amount,
    0
  );

  const totalSpent = filteredBudgets.reduce(
    (total, budget) => total + budget.spent,
    0
  );

  const remainingBudget = totalBudget - totalSpent;

  const overallProgress =
    totalBudget > 0
      ? (totalSpent / totalBudget) * 100
      : 0;

  const overBudgetCount = filteredBudgets.filter(
    (budget) => budget.spent > budget.amount
  ).length;

  const nearLimitCount = filteredBudgets.filter(
    (budget) =>
      budget.spent >= budget.amount * 0.8 &&
      budget.spent <= budget.amount
  ).length;

  const onTrackCount =
    filteredBudgets.length - nearLimitCount - overBudgetCount;

  // FORMAT MONTH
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

  // PROGRESS
  const getProgress = (spent, amount) => {
    if (!amount) return 0;

    return Math.min((spent / amount) * 100, 100);
  };

  // STATUS
  const getStatus = (spent, amount) => {
    const percentage =
      amount > 0 ? (spent / amount) * 100 : 0;

    if (percentage > 100) {
      return {
        label: "Over Budget",
        color: "text-rose-400 bg-rose-400/10",
        bar: "bg-rose-500",
      };
    }

    if (percentage >= 80) {
      return {
        label: "Near Limit",
        color: "text-orange-400 bg-orange-400/10",
        bar: "bg-orange-400",
      };
    }

    return {
      label: "On Track",
      color: "text-cyan-400 bg-cyan-400/10",
      bar: "bg-gradient-to-r from-blue-500 to-cyan-400",
    };
  };

  // RESET FORM
  const resetForm = () => {
    setFormData({
      category: "",
      amount: "",
      month: currentMonth,
      description: "",
    });

    setEditingId(null);
    setError("");
  };

  // ADD / UPDATE BUDGET
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !formData.category ||
      !formData.amount ||
      !formData.month
    ) {
      setError("Please fill all required fields.");
      return;
    }

    const amount = Number(formData.amount);

    if (!Number.isFinite(amount) || amount < 1) {
      setError("Please enter a valid budget amount.");
      return;
    }

    const selectedCategory = categoriesList.find(
      (category) => category._id === formData.category
    );

    if (!selectedCategory) {
      setError("Please select a valid expense category.");
      return;
    }

    const [year, month] = formData.month
      .split("-")
      .map(Number);

    const startDate = `${formData.month}-01`;

    const lastDay = new Date(year, month, 0).getDate();

    const endDate = `${formData.month}-${String(lastDay).padStart(2, "0")}`;

    const budgetData = {
      title:
        formData.description.trim() ||
        selectedCategory.name,
      categoryId: selectedCategory._id,
      amount,
      month,
      year,
      startDate,
      endDate,
    };

    try {
      setSaving(true);

      if (editingId) {
        await updateBudget(editingId, budgetData);
        setSuccess("Budget updated successfully!");
      } else {
        await addBudget(budgetData);
        setSuccess("New budget created successfully!");
      }

      setSelectedMonth(formData.month);
      resetForm();

      await fetchBudgetData();
    } catch (err) {
      setError(err.message || "Failed to save budget.");
    } finally {
      setSaving(false);
    }
  };

  // EDIT BUDGET
  const editBudget = (budget) => {
    setEditingId(budget.id);

    setFormData({
      category: budget.categoryId || "",
      amount: String(budget.amount),
      month: budget.month,
      description: budget.description || "",
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // DELETE BUDGET
  const deleteBudget = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this budget?"
    );

    if (!confirmDelete) return;

    try {
      setError("");
      setSuccess("");

      await deleteBudgetAPI(id);
      await fetchBudgetData();

      setSuccess("Budget deleted successfully!");
    } catch (err) {
      setError(err.message || "Failed to delete budget.");
    }
  };

  return (
    <div className="min-h-screen bg-[#061326] text-white overflow-hidden">

      <style>{`
        @keyframes budgetFade {
          from { opacity: 0; transform: translateY(25px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes budgetScale {
          from { opacity: 0; transform: scale(0.94); }
          to { opacity: 1; transform: scale(1); }
        }

        .budget-fade {
          animation: budgetFade 0.7s ease both;
        }

        .budget-scale {
          animation: budgetScale 0.6s ease both;
        }

        .budget-card {
          transition: all 0.35s ease;
        }

        .budget-card:hover {
          transform: translateY(-6px);
          border-color: rgba(96,165,250,0.45);
          box-shadow: 0 18px 40px rgba(0,0,0,0.25);
        }

        .budget-card:hover .budget-icon {
          transform: scale(1.1) rotate(-5deg);
        }

        .budget-icon {
          transition: transform 0.4s ease;
        }

        .budget-input {
          width: 100%;
          background: #172d49;
          border: 1px solid #29415f;
          color: white;
          border-radius: 12px;
          padding: 13px 15px;
          outline: none;
          transition: all 0.3s ease;
        }

        .budget-input:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59,130,246,0.12);
        }

        .budget-input::placeholder {
          color: #8293aa;
        }

        .budget-input option {
          background: #172d49;
          color: white;
        }

        .budget-progress-fill {
          transition: width 1.5s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .budget-button {
          transition: all 0.3s ease;
        }

        .budget-button:hover {
          transform: translateY(-2px);
        }

        .budget-button:active {
          transform: scale(0.96);
        }

        @media (prefers-reduced-motion: reduce) {
          .budget-fade,
          .budget-scale {
            animation: none;
          }

          .budget-progress-fill,
          .budget-card,
          .budget-icon,
          .budget-button {
            transition: none;
          }
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-8 budget-fade">

          <div>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 text-gray-400 hover:text-blue-400 text-sm mb-4 transition"
            >
              <ArrowLeft size={17} />
              Back to Dashboard
            </Link>

            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-blue-500/15 text-blue-400">
                <Target size={28} />
              </div>

              <div>
                <h1 className="text-3xl md:text-4xl font-bold">
                  Budget Planner
                </h1>

                <p className="text-gray-400 mt-1">
                  Plan your money and control your spending.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-[#0c203b] border border-[#1c3554] rounded-xl px-4 py-3">
            <CalendarDays className="text-blue-400" size={19} />

            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-transparent text-white outline-none cursor-pointer"
            />
          </div>
        </div>

        {/* SUCCESS */}
        {success && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-4 text-cyan-400 budget-fade">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={20} />
              <span>{success}</span>
            </div>

            <button onClick={() => setSuccess("")}>
              <X size={18} />
            </button>
          </div>
        )}

        {/* ERROR */}
        {error && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-400 budget-fade">
            <div className="flex items-center gap-2">
              <AlertTriangle size={19} />
              {error}
            </div>

            <button onClick={() => setError("")}>
              <X size={18} />
            </button>
          </div>
        )}

        {/* LOADING */}
        {loading && (
          <div className="mb-5 text-center text-blue-400">
            Loading budget data...
          </div>
        )}

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

          <div className="budget-card budget-scale bg-[#0c203b] border border-[#1c3554] rounded-2xl p-5">
            <div className="flex justify-between items-center mb-5">
              <div className="budget-icon p-3 rounded-xl bg-blue-500/15 text-blue-400">
                <Wallet size={23} />
              </div>

              <span className="text-xs text-blue-400 bg-blue-400/10 px-3 py-1 rounded-full">
                Total
              </span>
            </div>

            <p className="text-gray-400 text-sm">Total Budget</p>

            <h2 className="text-2xl font-bold mt-2">
              <AnimatedNumber value={totalBudget} formatter={currency} />
            </h2>

            <p className="text-gray-500 text-xs mt-2">
              <AnimatedNumber value={filteredBudgets.length} /> budget categories
            </p>
          </div>

          <div className="budget-card budget-scale bg-[#0c203b] border border-[#1c3554] rounded-2xl p-5">
            <div className="flex justify-between items-center mb-5">
              <div className="budget-icon p-3 rounded-xl bg-orange-500/15 text-orange-400">
                <TrendingDown size={23} />
              </div>

              <ArrowDownRight className="text-orange-400" size={22} />
            </div>

            <p className="text-gray-400 text-sm">Total Spent</p>

            <h2 className="text-2xl font-bold mt-2">
              <AnimatedNumber value={totalSpent} formatter={currency} />
            </h2>

            <p className="text-gray-500 text-xs mt-2">
              Money already used
            </p>
          </div>

          <div className="budget-card budget-scale bg-[#0c203b] border border-[#1c3554] rounded-2xl p-5">
            <div className="flex justify-between items-center mb-5">
              <div className="budget-icon p-3 rounded-xl bg-cyan-500/15 text-cyan-400">
                <PiggyBank size={23} />
              </div>

              <ArrowUpRight className="text-cyan-400" size={22} />
            </div>

            <p className="text-gray-400 text-sm">Remaining Budget</p>

            <h2 className={`text-2xl font-bold mt-2 ${
              remainingBudget < 0 ? "text-rose-400" : "text-cyan-400"
            }`}>
              <AnimatedNumber value={remainingBudget} formatter={currency} />
            </h2>

            <p className="text-gray-500 text-xs mt-2">
              Available amount
            </p>
          </div>

          <div className="budget-card budget-scale bg-[#0c203b] border border-[#1c3554] rounded-2xl p-5">
            <div className="flex justify-between items-center mb-5">
              <div className="budget-icon p-3 rounded-xl bg-purple-500/15 text-purple-400">
                <CircleDollarSign size={23} />
              </div>

              <span className="text-xs text-purple-400 bg-purple-400/10 px-3 py-1 rounded-full">
                Usage
              </span>
            </div>

            <p className="text-gray-400 text-sm">Budget Usage</p>

            <h2 className="text-2xl font-bold mt-2">
              <AnimatedNumber
                value={overallProgress}
                decimals={1}
                formatter={(number) => `${number.toFixed(1)}%`}
              />
            </h2>

            <p className="text-gray-500 text-xs mt-2">
              Overall spending progress
            </p>
          </div>
        </div>

        {/* OVERALL PROGRESS */}
        <div className="bg-gradient-to-r from-[#102b4c] to-[#10213b] border border-blue-500/20 rounded-2xl p-6 md:p-8 mb-8 budget-fade">

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Target className="text-blue-400" size={22} />

                <h2 className="text-xl font-bold">
                  Overall Budget Overview
                </h2>
              </div>

              <p className="text-gray-400 text-sm">
                Your financial progress for {formatMonth(selectedMonth)}
              </p>
            </div>

            <div className="text-left md:text-right">
              <h3 className="text-3xl font-bold text-blue-400">
                <AnimatedNumber
                  value={overallProgress}
                  decimals={1}
                  formatter={(number) => `${number.toFixed(1)}%`}
                />
              </h3>

              <p className="text-gray-400 text-sm">Budget used</p>
            </div>
          </div>

          <ScrollProgress
            value={overallProgress}
            height="h-4"
            color={
              overallProgress >= 100
                ? "bg-rose-500"
                : overallProgress >= 80
                ? "bg-orange-400"
                : "bg-gradient-to-r from-blue-500 to-cyan-400"
            }
          />

          <div className="flex justify-between gap-3 mt-4 text-sm">
            <span className="text-gray-400">
              Spent:{" "}
              <span className="text-white font-semibold">
                <AnimatedNumber value={totalSpent} formatter={currency} />
              </span>
            </span>

            <span className="text-gray-400">
              Budget:{" "}
              <span className="text-white font-semibold">
                <AnimatedNumber value={totalBudget} formatter={currency} />
              </span>
            </span>
          </div>
        </div>

        {/* CREATE BUDGET FORM */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">

          <div className="lg:col-span-2 bg-[#0c203b] border border-[#1c3554] rounded-2xl p-6 budget-card budget-fade">

            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  {editingId ? (
                    <Pencil size={21} className="text-blue-400" />
                  ) : (
                    <Plus size={22} className="text-blue-400" />
                  )}

                  {editingId ? "Update Budget" : "Create New Budget"}
                </h2>

                <p className="text-gray-400 text-sm mt-1">
                  Set a spending limit for your category.
                </p>
              </div>

              {editingId && (
                <button
                  onClick={resetForm}
                  className="text-gray-400 hover:text-rose-400 transition"
                >
                  <X size={21} />
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                <div>
                  <label className="block text-sm text-gray-300 mb-2">
                    Select Category *
                  </label>

                  <select
                    required
                    className="budget-input"
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        category: e.target.value,
                      })
                    }
                  >
                    <option value="">Choose Category</option>

                    {categoriesList.map((category) => (
                      <option key={category._id} value={category._id}>
                        {category.name}
                      </option>
                    ))}
                  </select>

                  {!loading && categoriesList.length === 0 && (
                    <p className="text-orange-400 text-xs mt-2">
                      No active expense categories found. Please ask admin to add categories.
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm text-gray-300 mb-2">
                    Budget Amount (₹) *
                  </label>

                  <div className="relative">
                    <IndianRupee
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="number"
                      min="1"
                      required
                      placeholder="Enter budget amount"
                      className="budget-input pl-10"
                      value={formData.amount}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          amount: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-300 mb-2">
                    Select Month *
                  </label>

                  <input
                    type="month"
                    required
                    className="budget-input"
                    value={formData.month}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        month: e.target.value,
                      })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-300 mb-2">
                    Description
                  </label>

                  <input
                    type="text"
                    placeholder="Enter short description"
                    className="budget-input"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        description: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-3 mt-6">
                <button
                  type="submit"
                  disabled={saving || categoriesList.length === 0}
                  className="budget-button flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 font-semibold shadow-lg shadow-blue-500/20 disabled:opacity-50"
                >
                  {editingId ? <Pencil size={18} /> : <Plus size={19} />}

                  {saving
                    ? "Please wait..."
                    : editingId
                    ? "Update Budget"
                    : "Create Budget"}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  className="budget-button px-6 py-3 rounded-xl bg-[#172d49] border border-[#29415f] text-gray-300 hover:bg-[#203b5c]"
                >
                  Reset
                </button>
              </div>
            </form>
          </div>

          {/* SMART TIP */}
          <div className="bg-[#0c203b] border border-[#1c3554] rounded-2xl p-6 budget-card budget-fade">

            <div className="flex items-center gap-3 mb-5">
              <div className="budget-icon p-3 rounded-xl bg-blue-400/10 text-blue-400">
                <Sparkles size={23} />
              </div>

              <h2 className="font-bold text-lg">Smart Budget Tip</h2>
            </div>

            <p className="text-gray-300 leading-7 text-sm">
              Try to keep your spending below 80% of your planned budget.
              This helps you maintain an emergency reserve and improve
              your savings.
            </p>

            <div className="mt-6 p-4 rounded-xl bg-[#172d49] border border-[#29415f]">
              <div className="flex items-center gap-2 text-blue-400 mb-2">
                <Target size={18} />

                <span className="font-semibold text-sm">
                  Your Budget Goal
                </span>
              </div>

              <p className="text-gray-400 text-xs">
                Keep track of your spending and review your budgets regularly.
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between text-sm">
              <span className="text-gray-400">Categories created</span>

              <span className="font-bold text-white">
                <AnimatedNumber value={filteredBudgets.length} />
              </span>
            </div>
          </div>
        </div>

        {/* BUDGET STATUS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">

          <div className="budget-card bg-[#0c203b] border border-[#1c3554] rounded-2xl p-5 flex items-center gap-4">
            <div className="budget-icon p-3 rounded-xl bg-cyan-500/10 text-cyan-400">
              <CheckCircle2 size={24} />
            </div>

            <div>
              <h3 className="text-2xl font-bold">
                <AnimatedNumber value={onTrackCount} />
              </h3>

              <p className="text-gray-400 text-sm">On Track</p>
            </div>
          </div>

          <div className="budget-card bg-[#0c203b] border border-[#1c3554] rounded-2xl p-5 flex items-center gap-4">
            <div className="budget-icon p-3 rounded-xl bg-orange-500/10 text-orange-400">
              <Clock size={24} />
            </div>

            <div>
              <h3 className="text-2xl font-bold">
                <AnimatedNumber value={nearLimitCount} />
              </h3>

              <p className="text-gray-400 text-sm">Near Limit</p>
            </div>
          </div>

          <div className="budget-card bg-[#0c203b] border border-[#1c3554] rounded-2xl p-5 flex items-center gap-4">
            <div className="budget-icon p-3 rounded-xl bg-rose-500/10 text-rose-400">
              <AlertTriangle size={24} />
            </div>

            <div>
              <h3 className="text-2xl font-bold">
                <AnimatedNumber value={overBudgetCount} />
              </h3>

              <p className="text-gray-400 text-sm">Over Budget</p>
            </div>
          </div>
        </div>

        {/* BUDGET TRACKER */}
        <div className="mb-8">

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
            <div>
              <h2 className="text-2xl font-bold">Budget Tracker</h2>

              <p className="text-gray-400 text-sm mt-1">
                Manage your category-wise budgets.
              </p>
            </div>

            <span className="text-sm text-gray-400 bg-[#0c203b] border border-[#1c3554] px-4 py-2 rounded-xl">
              {formatMonth(selectedMonth)}
            </span>
          </div>

          {loading ? (
            <div className="bg-[#0c203b] border border-[#1c3554] rounded-2xl p-12 text-center">
              <p className="text-gray-400">Loading budgets...</p>
            </div>
          ) : filteredBudgets.length === 0 ? (
            <div className="bg-[#0c203b] border border-[#1c3554] rounded-2xl p-12 text-center budget-fade">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
                <Target size={30} />
              </div>

              <h3 className="text-xl font-bold mb-2">
                No Budgets Found
              </h3>

              <p className="text-gray-400 text-sm">
                Create your first budget for {formatMonth(selectedMonth)}.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

              {filteredBudgets.map((budget, index) => {
                const Icon = getCategoryIcon(budget.category);
                const color = getCategoryColor(budget.category);
                const status = getStatus(budget.spent, budget.amount);

                const progress = getProgress(
                  budget.spent,
                  budget.amount
                );

                const remaining = budget.amount - budget.spent;

                return (
                  <div
                    key={budget.id}
                    className="budget-card budget-scale bg-[#0c203b] border border-[#1c3554] rounded-2xl p-5"
                    style={{
                      animationDelay: `${index * 0.08}s`,
                    }}
                  >
                    <div className="flex justify-between items-start mb-5">
                      <div className="flex items-center gap-3">
                        <div className={`budget-icon p-3 rounded-xl ${color}`}>
                          <Icon size={23} />
                        </div>

                        <div>
                          <h3 className="font-bold">
                            {budget.category}
                          </h3>

                          <p className="text-xs text-gray-500 mt-1">
                            {budget.description || "Monthly budget"}
                          </p>
                        </div>
                      </div>

                      <span className={`text-xs px-3 py-1.5 rounded-full ${status.color}`}>
                        {status.label}
                      </span>
                    </div>

                    <div className="flex items-end justify-between mb-3">
                      <div>
                        <p className="text-xs text-gray-400 mb-1">
                          Amount Spent
                        </p>

                        <h3 className="text-xl font-bold">
                          <AnimatedNumber
                            value={budget.spent}
                            formatter={currency}
                          />
                        </h3>
                      </div>

                      <div className="text-right">
                        <p className="text-xs text-gray-400 mb-1">
                          Budget Limit
                        </p>

                        <p className="font-semibold text-gray-300">
                          <AnimatedNumber
                            value={budget.amount}
                            formatter={currency}
                          />
                        </p>
                      </div>
                    </div>

                    <ScrollProgress
                      value={progress}
                      height="h-2.5"
                      color={status.bar}
                    />

                    <div className="flex justify-between items-center mt-3 mb-5">
                      <span className="text-xs text-gray-400">
                        <AnimatedNumber
                          value={progress}
                          decimals={1}
                          formatter={(number) => `${number.toFixed(1)}%`}
                        />{" "}
                        used
                      </span>

                      <span className={`text-xs font-semibold ${
                        remaining < 0 ? "text-rose-400" : "text-cyan-400"
                      }`}>
                        {remaining < 0 ? "Exceeded: " : "Left: "}

                        <AnimatedNumber
                          value={Math.abs(remaining)}
                          formatter={currency}
                        />
                      </span>
                    </div>

                    <div className="border-t border-[#1c3554] pt-4 flex items-center justify-between">
                      <span className="text-xs text-gray-500">
                        {formatMonth(budget.month)}
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => editBudget(budget)}
                          className="budget-button p-2 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20"
                          title="Edit Budget"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => deleteBudget(budget.id)}
                          className="budget-button p-2 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
                          title="Delete Budget"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* BUDGET ALERTS */}
        {filteredBudgets.some(
          (budget) => budget.spent >= budget.amount * 0.8
        ) && (
          <div className="bg-orange-500/5 border border-orange-500/20 rounded-2xl p-5 mb-8 budget-fade">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-orange-500/10 text-orange-400">
                <AlertTriangle size={21} />
              </div>

              <h3 className="font-bold text-orange-400">
                Budget Alerts
              </h3>
            </div>

            <div className="space-y-3">
              {filteredBudgets
                .filter(
                  (budget) => budget.spent >= budget.amount * 0.8
                )
                .map((budget) => {
                  const isOver = budget.spent > budget.amount;

                  return (
                    <div
                      key={budget.id}
                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm"
                    >
                      <p className="text-gray-300">
                        <span className={
                          isOver
                            ? "text-rose-400 font-semibold"
                            : "text-orange-400 font-semibold"
                        }>
                          {budget.category}
                        </span>

                        {isOver
                          ? " has exceeded its budget."
                          : " is approaching its budget limit."}
                      </p>

                      <span className="text-gray-400">
                        {currency(budget.spent)} / {currency(budget.amount)}
                      </span>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Budget;
