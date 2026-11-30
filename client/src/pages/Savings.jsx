
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import {
  PiggyBank,
  TrendingUp,
  Plus,
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Target,
  CheckCircle2,
  X,
  Sparkles,
  Clock,
  IndianRupee,
  Trash2,
  Plane,
  Home,
  Car,
  GraduationCap,
  Heart,
  Trophy,
  FileText,
  ArrowDownRight,
} from "lucide-react";

import {
  getSavings,
  getSavingsGoals,
  addSaving,
  addSavingsGoal,
  deleteSaving as deleteSavingAPI,
  deleteSavingsGoal as deleteSavingsGoalAPI,
} from "../services/api";

/* =========================
   COUNT UP ANIMATION
========================= */

const AnimatedNumber = ({ value, currency = false, duration = 1400 }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let frame;
    let startTime;

    const endValue = Number(value) || 0;

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;

      const progress = Math.min(
        (timestamp - startTime) / duration,
        1
      );

      const easeOut = 1 - Math.pow(1 - progress, 4);

      setCount(Math.round(endValue * easeOut));

      if (progress < 1) {
        frame = requestAnimationFrame(animate);
      }
    };

    frame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  const formatted = currency
    ? new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }).format(count)
    : count.toLocaleString("en-IN");

  return <>{formatted}</>;
};

/* =========================
   SCROLL PROGRESS ANIMATION
========================= */

const ScrollProgress = ({
  value,
  color = "from-blue-500 to-cyan-400",
  height = "h-3",
}) => {
  const progressRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = progressRef.current;

    if (!element) return;

    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(element);
        }
      },
      {
        threshold: 0.15,
      }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  const progress = Math.max(0, Math.min(Number(value) || 0, 100));

  return (
    <div
      ref={progressRef}
      className={`w-full ${height} bg-[#172d49] rounded-full overflow-hidden`}
    >
      <div
        className={`h-full rounded-full bg-gradient-to-r ${color} ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        style={{
          width: visible ? `${progress}%` : "0%",
          transition:
            "width 1.6s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.5s ease",
          boxShadow: visible
            ? "0 0 14px rgba(59,130,246,0.35)"
            : "none",
        }}
      />
    </div>
  );
};

/* =========================
   SAVINGS PAGE
========================= */

const Savings = () => {
  const today = new Date().toISOString().split("T")[0];

  const [formData, setFormData] = useState({
    title: "",
    amount: "",
    goal: "",
    date: today,
    description: "",
  });

  const [goalData, setGoalData] = useState({
    title: "",
    target: "",
    deadline: "",
    category: "Personal",
  });

  // Backend data
  const [savings, setSavings] = useState([]);
  const [goals, setGoals] = useState([]);

  const [loading, setLoading] = useState(true);
  const [savingLoading, setSavingLoading] = useState(false);
  const [goalLoading, setGoalLoading] = useState(false);

  const [error, setError] = useState("");
  const [goalError, setGoalError] = useState("");
  const [success, setSuccess] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  /* =========================
     FORMAT AMOUNT
  ========================= */

  const formatAmount = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);
  };

  /* =========================
     FORMAT BACKEND DATA
  ========================= */

  const formatSavings = (data) => {
    return (data || []).map((item) => ({
      id: item._id,
      title: item.title,
      amount: Number(item.amount),
      goal: item.goalId?.title || "Unknown Goal",
      goalId: item.goalId?._id || item.goalId,
      date: item.date
        ? new Date(item.date).toISOString().split("T")[0]
        : "",
      description: item.description || "",
    }));
  };

  const formatGoals = (data) => {
    return (data || []).map((item) => ({
      id: item._id,
      title: item.title,
      target: Number(item.targetAmount),
      saved: Number(item.savedAmount),
      deadline: item.deadline
        ? new Date(item.deadline).toISOString().split("T")[0]
        : "",
      category: item.category,
      status: item.status,
    }));
  };

  /* =========================
     LOAD SAVINGS DATA
  ========================= */

  const loadSavingsData = async () => {
    try {
      setError("");

      const [savingResponse, goalResponse] = await Promise.all([
        getSavings(),
        getSavingsGoals(),
      ]);

      setSavings(formatSavings(savingResponse.savings));
      setGoals(formatGoals(goalResponse.goals));
    } catch (err) {
      setError(err.message || "Failed to load savings data.");
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      await loadSavingsData();
      setLoading(false);
    };

    fetchData();
  }, []);

  /* =========================
     SUCCESS MESSAGE
  ========================= */

  const showSuccess = (message) => {
    setSuccess(message);

    setTimeout(() => {
      setSuccess("");
    }, 3000);
  };

  /* =========================
     CALCULATIONS
  ========================= */

  const totalSavings = savings.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  );

  const totalGoalSavings = goals.reduce(
    (total, item) => total + Number(item.saved || 0),
    0
  );

  const totalTarget = goals.reduce(
    (total, item) => total + Number(item.target || 0),
    0
  );

  const currentMonth = new Date().toISOString().slice(0, 7);

  const monthlySavings = savings
    .filter((item) => item.date?.slice(0, 7) === currentMonth)
    .reduce((total, item) => total + Number(item.amount || 0), 0);

  const remainingAmount = Math.max(
    totalTarget - totalGoalSavings,
    0
  );

  const overallProgress = totalTarget
    ? Math.min(
        Math.round((totalGoalSavings / totalTarget) * 100),
        100
      )
    : 0;

  /* =========================
     FORM HANDLERS
  ========================= */

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
  };

  const handleGoalChange = (e) => {
    setGoalData({
      ...goalData,
      [e.target.name]: e.target.value,
    });

    setGoalError("");
  };

  /* =========================
     ADD NEW SAVING
  ========================= */

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.title.trim() ||
      !formData.amount ||
      !formData.goal ||
      !formData.date
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (Number(formData.amount) <= 0) {
      setError("Please enter a valid savings amount.");
      return;
    }

    try {
      setSavingLoading(true);
      setError("");

      await addSaving({
        title: formData.title.trim(),
        amount: Number(formData.amount),
        goalId: formData.goal,
        date: formData.date,
        description: formData.description,
      });

      await loadSavingsData();

      setFormData({
        title: "",
        amount: "",
        goal: "",
        date: new Date().toISOString().split("T")[0],
        description: "",
      });

      showSuccess("Savings added successfully!");
    } catch (err) {
      setError(err.message || "Failed to add savings.");
    } finally {
      setSavingLoading(false);
    }
  };

  /* =========================
     CREATE NEW SAVINGS GOAL
  ========================= */

  const handleGoalSubmit = async (e) => {
    e.preventDefault();

    if (
      !goalData.title.trim() ||
      !goalData.target ||
      !goalData.deadline
    ) {
      setGoalError("Please fill in all goal details.");
      return;
    }

    if (Number(goalData.target) <= 0) {
      setGoalError("Please enter a valid target amount.");
      return;
    }

    try {
      setGoalLoading(true);
      setGoalError("");

      await addSavingsGoal({
        title: goalData.title.trim(),
        targetAmount: Number(goalData.target),
        deadline: goalData.deadline,
        category: goalData.category,
      });

      await loadSavingsData();

      setGoalData({
        title: "",
        target: "",
        deadline: "",
        category: "Personal",
      });

      showSuccess("New savings goal created!");
    } catch (err) {
      setGoalError(err.message || "Failed to create savings goal.");
    } finally {
      setGoalLoading(false);
    }
  };

  /* =========================
     DELETE SAVING
  ========================= */

  const deleteSaving = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this saving?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await deleteSavingAPI(id);

      await loadSavingsData();

      showSuccess("Saving deleted successfully!");
    } catch (err) {
      setError(err.message || "Failed to delete saving.");
    }
  };

  /* =========================
     DELETE SAVINGS GOAL
  ========================= */

  const deleteGoal = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this savings goal?"
    );

    if (!confirmed) return;

    try {
      setGoalError("");

      await deleteSavingsGoalAPI(id);

      await loadSavingsData();

      showSuccess("Savings goal deleted successfully!");
    } catch (err) {
      setGoalError(err.message || "Failed to delete goal.");
    }
  };

  /* =========================
     CATEGORY ICONS
  ========================= */

  const getGoalIcon = (category) => {
    const icons = {
      Personal: Heart,
      Travel: Plane,
      Electronics: Target,
      Home: Home,
      Vehicle: Car,
      Education: GraduationCap,
    };

    return icons[category] || Target;
  };

  /* =========================
     FILTER SAVINGS
  ========================= */

  const filteredSavings = savings.filter((item) => {
    if (activeTab === "all") return true;

    if (activeTab === "thisMonth") {
      return item.date?.slice(0, 7) === currentMonth;
    }

    return item.goal === activeTab;
  });

  /* =========================
     RESET FORM
  ========================= */

  const resetForm = () => {
    setFormData({
      title: "",
      amount: "",
      goal: "",
      date: new Date().toISOString().split("T")[0],
      description: "",
    });

    setError("");
  };

  /* =========================
     UI
  ========================= */

  return (
    <div className="min-h-screen bg-[#061326] text-white overflow-hidden">

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* HEADER */}

        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-5 mb-8 animate-[savingsFade_0.7s_ease-out]">

          <div>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 text-gray-400 hover:text-blue-400 text-sm mb-4 transition duration-300"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </Link>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-blue-500/15 flex items-center justify-center animate-[savingsFloat_3s_ease-in-out_infinite]">
                <PiggyBank size={25} className="text-blue-400" />
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-bold">
                  Manage <span className="text-blue-400">Savings</span>
                </h1>

                <p className="text-gray-400 text-sm mt-1">
                  Build your future, one saving at a time.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-400 bg-[#10243d] border border-white/10 rounded-xl px-4 py-3 hover:border-blue-400/40 transition">
            <CalendarDays size={17} className="text-blue-400" />
            {new Date().toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </div>
        </div>

        {/* LOADING */}

        {loading && (
          <div className="text-center py-5 text-blue-400 text-sm">
            Loading savings data...
          </div>
        )}

        {/* SUCCESS MESSAGE */}

        {success && (
          <div className="flex items-center justify-between gap-3 bg-green-500/10 border border-green-500/30 text-green-400 rounded-xl p-4 mb-6 animate-[savingsFade_0.3s_ease-out]">
            <div className="flex items-center gap-3">
              <CheckCircle2 size={22} />

              <div>
                <p className="font-semibold text-sm">{success}</p>
                <p className="text-xs text-green-400/70 mt-1">
                  Your savings information has been updated.
                </p>
              </div>
            </div>

            <button
              onClick={() => setSuccess("")}
              className="hover:scale-110 transition"
            >
              <X size={19} />
            </button>
          </div>
        )}

        {/* SUMMARY CARDS */}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">

          {/* TOTAL SAVINGS */}

          <div className="group relative overflow-hidden bg-[#0c203b] border border-white/10 rounded-2xl p-5 hover:border-blue-400/40 hover:-translate-y-2 hover:shadow-xl hover:shadow-blue-950/30 transition-all duration-500 animate-[savingsFade_0.6s_ease-out]">
            <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full bg-blue-500/10 blur-2xl group-hover:bg-blue-500/25 group-hover:scale-150 transition-all duration-700" />

            <div className="relative">
              <div className="flex justify-between items-center mb-5">
                <div className="w-12 h-12 bg-blue-500/15 rounded-xl flex items-center justify-center group-hover:rotate-12 group-hover:scale-110 transition-all duration-500">
                  <PiggyBank size={24} className="text-blue-400" />
                </div>

                <ArrowUpRight size={20} className="text-blue-400 group-hover:translate-x-1 group-hover:-translate-y-1 transition" />
              </div>

              <p className="text-gray-400 text-sm">Total Savings</p>

              <h2 className="text-2xl font-bold mt-2">
                <AnimatedNumber value={totalSavings} currency />
              </h2>

              <p className="text-gray-500 text-xs mt-2">
                All recorded contributions
              </p>
            </div>
          </div>

          {/* MONTHLY SAVINGS */}

          <div className="group relative overflow-hidden bg-[#0c203b] border border-white/10 rounded-2xl p-5 hover:border-indigo-400/40 hover:-translate-y-2 hover:shadow-xl hover:shadow-indigo-950/30 transition-all duration-500 animate-[savingsFade_0.8s_ease-out]">
            <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full bg-indigo-500/10 blur-2xl group-hover:bg-indigo-500/25 group-hover:scale-150 transition-all duration-700" />

            <div className="relative">
              <div className="flex justify-between items-center mb-5">
                <div className="w-12 h-12 bg-indigo-500/15 rounded-xl flex items-center justify-center group-hover:rotate-12 group-hover:scale-110 transition-all duration-500">
                  <CalendarDays size={24} className="text-indigo-400" />
                </div>

                <TrendingUp size={20} className="text-indigo-400" />
              </div>

              <p className="text-gray-400 text-sm">This Month</p>

              <h2 className="text-2xl font-bold mt-2">
                <AnimatedNumber value={monthlySavings} currency />
              </h2>

              <p className="text-gray-500 text-xs mt-2">
                Savings this month
              </p>
            </div>
          </div>

          {/* ACTIVE GOALS */}

          <div className="group relative overflow-hidden bg-[#0c203b] border border-white/10 rounded-2xl p-5 hover:border-cyan-400/40 hover:-translate-y-2 hover:shadow-xl hover:shadow-cyan-950/30 transition-all duration-500 animate-[savingsFade_1s_ease-out]">
            <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full bg-cyan-500/10 blur-2xl group-hover:bg-cyan-500/25 group-hover:scale-150 transition-all duration-700" />

            <div className="relative">
              <div className="flex justify-between items-center mb-5">
                <div className="w-12 h-12 bg-cyan-500/15 rounded-xl flex items-center justify-center group-hover:rotate-12 group-hover:scale-110 transition-all duration-500">
                  <Trophy size={24} className="text-cyan-400" />
                </div>

                <Sparkles size={20} className="text-cyan-400" />
              </div>

              <p className="text-gray-400 text-sm">Active Goals</p>

              <h2 className="text-2xl font-bold mt-2">
                <AnimatedNumber value={goals.filter((goal) => goal.status !== "completed").length} />
              </h2>

              <p className="text-gray-500 text-xs mt-2">
                Savings goals created
              </p>
            </div>
          </div>

          {/* REMAINING */}

          <div className="group relative overflow-hidden bg-[#0c203b] border border-white/10 rounded-2xl p-5 hover:border-purple-400/40 hover:-translate-y-2 hover:shadow-xl hover:shadow-purple-950/30 transition-all duration-500 animate-[savingsFade_1.2s_ease-out]">
            <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full bg-purple-500/10 blur-2xl group-hover:bg-purple-500/25 group-hover:scale-150 transition-all duration-700" />

            <div className="relative">
              <div className="flex justify-between items-center mb-5">
                <div className="w-12 h-12 bg-purple-500/15 rounded-xl flex items-center justify-center group-hover:rotate-12 group-hover:scale-110 transition-all duration-500">
                  <Target size={24} className="text-purple-400" />
                </div>

                <ArrowDownRight size={20} className="text-purple-400" />
              </div>

              <p className="text-gray-400 text-sm">Remaining Goals</p>

              <h2 className="text-2xl font-bold mt-2">
                <AnimatedNumber value={remainingAmount} currency />
              </h2>

              <p className="text-gray-500 text-xs mt-2">
                Amount left to reach goals
              </p>
            </div>
          </div>
        </div>

        {/* OVERALL PROGRESS */}

        <div className="bg-[#0c203b] border border-white/10 rounded-2xl p-6 mb-8 hover:border-blue-400/20 transition duration-500 animate-[savingsFade_0.8s_ease-out]">

          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-blue-500/15 flex items-center justify-center">
                <Target size={22} className="text-blue-400" />
              </div>

              <div>
                <h2 className="font-bold text-lg">
                  Overall Savings Progress
                </h2>

                <p className="text-gray-400 text-xs mt-1">
                  Your progress towards all savings goals
                </p>
              </div>
            </div>

            <div className="text-right">
              <p className="text-2xl font-bold text-blue-400">
                <AnimatedNumber value={overallProgress} />%
              </p>

              <p className="text-xs text-gray-500">
                Overall completed
              </p>
            </div>
          </div>

          <ScrollProgress
            value={overallProgress}
            color="from-blue-500 via-indigo-500 to-cyan-400"
          />

          <div className="flex justify-between gap-3 mt-3 text-xs text-gray-400">
            <span>
              Saved: <AnimatedNumber value={totalGoalSavings} currency />
            </span>

            <span>
              Target: <AnimatedNumber value={totalTarget} currency />
            </span>
          </div>
        </div>

        {/* MAIN CONTENT */}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">

          {/* ADD SAVINGS FORM */}

          <div className="lg:col-span-2 bg-[#0c203b] border border-white/10 rounded-2xl p-5 sm:p-7 shadow-xl shadow-black/10 hover:border-blue-400/20 transition-all duration-500 animate-[savingsFade_0.9s_ease-out]">

            <div className="flex items-center gap-3 mb-7">
              <div className="w-11 h-11 rounded-xl bg-blue-500/15 flex items-center justify-center">
                <Plus size={23} className="text-blue-400" />
              </div>

              <div>
                <h2 className="text-lg font-bold">Add New Savings</h2>

                <p className="text-gray-400 text-xs mt-1">
                  Add money towards your savings goals.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                <div>
                  <label className="block text-sm text-gray-300 mb-2">
                    Savings Title <span className="text-blue-400">*</span>
                  </label>

                  <div className="relative">
                    <FileText size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />

                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      placeholder="e.g. Monthly Savings"
                      required
                      className="w-full bg-[#172d49] border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 hover:border-white/20 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-300 mb-2">
                    Amount <span className="text-blue-400">*</span>
                  </label>

                  <div className="relative">
                    <IndianRupee size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400" />

                    <input
                      type="number"
                      name="amount"
                      value={formData.amount}
                      onChange={handleChange}
                      placeholder="Enter amount"
                      min="1"
                      required
                      className="w-full bg-[#172d49] border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 hover:border-white/20 transition"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Savings Goal <span className="text-blue-400">*</span>
                </label>

                <select
                  name="goal"
                  value={formData.goal}
                  onChange={handleChange}
                  required
                  className="w-full bg-[#172d49] border border-white/10 rounded-xl py-3.5 px-4 text-sm text-gray-300 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
                >
                  <option value="">Select Savings Goal</option>

                  {goals
                    .filter((goal) => goal.status !== "completed")
                    .map((goal) => (
                      <option key={goal.id} value={goal.id}>
                        {goal.title}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Savings Date <span className="text-blue-400">*</span>
                </label>

                <div className="relative">
                  <CalendarDays size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />

                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    required
                    className="w-full bg-[#172d49] border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm text-gray-300 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition [color-scheme:dark]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Description
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Add some details about your savings..."
                  className="w-full bg-[#172d49] border border-white/10 rounded-xl py-3 px-4 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition resize-none"
                />
              </div>

              {error && (
                <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg p-3 animate-[savingsFade_0.3s_ease-out]">
                  {error}
                </p>
              )}

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="submit"
                  disabled={savingLoading || loading || goals.length === 0}
                  className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3.5 rounded-xl shadow-lg shadow-blue-600/20 hover:shadow-blue-500/30 hover:-translate-y-1 active:scale-[0.98] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Plus size={19} />
                  {savingLoading ? "Adding..." : "Add Savings"}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  className="sm:w-32 border border-white/15 bg-[#172d49] hover:bg-[#203b5b] hover:border-blue-400/30 text-gray-300 font-medium py-3.5 rounded-xl transition-all duration-300"
                >
                  Reset
                </button>
              </div>

              {goals.length === 0 && !loading && (
                <p className="text-yellow-400 text-xs">
                  Please create a savings goal before adding a saving.
                </p>
              )}
            </form>
          </div>

          {/* RIGHT SIDE */}

          <div className="space-y-5">

            {/* SMART SAVINGS TIP */}

            <div className="group relative overflow-hidden bg-gradient-to-br from-blue-600 via-indigo-700 to-[#172d49] rounded-2xl p-6 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-950/30 transition-all duration-500">
              <div className="absolute -right-12 -top-12 w-40 h-40 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition duration-700" />

              <div className="relative z-10">
                <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center mb-5 group-hover:rotate-12 group-hover:scale-110 transition duration-500">
                  <Sparkles size={24} />
                </div>

                <h3 className="text-xl font-bold mb-2">
                  Smart Savings Tip
                </h3>

                <p className="text-blue-100 text-sm leading-6">
                  Save a small amount regularly. Consistent savings can help you achieve your biggest financial dreams.
                </p>

                <div className="flex items-center gap-2 text-xs text-blue-100 mt-6">
                  <CheckCircle2 size={16} />
                  Save today. Shine tomorrow.
                </div>
              </div>
            </div>

            {/* SAVINGS OVERVIEW */}

            <div className="bg-[#0c203b] border border-white/10 rounded-2xl p-5 hover:border-blue-400/30 transition-all duration-500">
              <h3 className="font-bold mb-5">Savings Overview</h3>

              <div className="space-y-5">

                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-400">Total Target</span>

                    <span className="text-white font-semibold">
                      <AnimatedNumber value={totalTarget} currency />
                    </span>
                  </div>

                  <ScrollProgress
                    value={totalTarget > 0 ? 100 : 0}
                    color="from-blue-500 to-indigo-400"
                    height="h-2"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-400">Amount Saved</span>

                    <span className="text-blue-400 font-semibold">
                      <AnimatedNumber value={totalGoalSavings} currency />
                    </span>
                  </div>

                  <ScrollProgress
                    value={overallProgress}
                    color="from-blue-500 to-cyan-400"
                    height="h-2"
                  />
                </div>

              </div>
            </div>

            {/* TRACKING INFO */}

            <div className="bg-[#0c203b] border border-white/10 rounded-2xl p-5 hover:border-blue-400/30 hover:-translate-y-1 transition-all duration-500">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-500/15 flex items-center justify-center">
                  <CheckCircle2 size={20} className="text-blue-400" />
                </div>

                <div>
                  <h3 className="text-sm font-semibold">
                    Savings Tracker
                  </h3>

                  <p className="text-gray-500 text-xs mt-1">
                    Every saving brings you closer to your goal.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SAVINGS GOALS */}

        <div className="bg-[#0c203b] border border-white/10 rounded-2xl p-5 sm:p-6 mb-8 hover:border-blue-400/20 transition-all duration-500 animate-[savingsFade_1s_ease-out]">

          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
            <div>
              <h2 className="text-lg font-bold">Your Savings Goals</h2>

              <p className="text-gray-400 text-xs mt-1">
                Track your progress and achieve your dreams.
              </p>
            </div>

            <span className="text-xs text-blue-400 bg-blue-500/10 border border-blue-500/20 px-3 py-2 rounded-lg">
              <AnimatedNumber value={goals.filter((goal) => goal.status !== "completed").length} /> Active Goals
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

            {goals.map((goal, index) => {
              const Icon = getGoalIcon(goal.category);

              const progress = goal.target
                ? Math.min(
                    Math.round((goal.saved / goal.target) * 100),
                    100
                  )
                : 0;

              return (
                <div
                  key={goal.id}
                  style={{
                    animationDelay: `${index * 120}ms`,
                  }}
                  className="group bg-[#10243d] border border-white/10 rounded-2xl p-5 hover:border-blue-400/40 hover:-translate-y-2 hover:shadow-xl hover:shadow-blue-950/30 transition-all duration-500 animate-[savingsFade_0.7s_ease-out_both]"
                >
                  <div className="flex justify-between items-start mb-5">
                    <div className="w-12 h-12 rounded-xl bg-blue-500/15 flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition duration-500">
                      <Icon size={23} className="text-blue-400" />
                    </div>

                    <button
                      onClick={() => deleteGoal(goal.id)}
                      title="Delete goal"
                      className="p-2 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 hover:scale-110 transition-all duration-300"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <h3 className="font-bold text-lg mb-1">
                    {goal.title}
                  </h3>

                  <p className="text-gray-500 text-xs mb-5">
                    Target Date: {goal.deadline}
                  </p>

                  <div className="flex justify-between items-end mb-2">
                    <div>
                      <p className="text-gray-500 text-xs">
                        Saved Amount
                      </p>

                      <p className="text-lg font-bold text-blue-400 mt-1">
                        <AnimatedNumber value={goal.saved} currency />
                      </p>
                    </div>

                    <span className="text-sm font-semibold text-cyan-400">
                      <AnimatedNumber value={progress} />%
                    </span>
                  </div>

                  <ScrollProgress
                    value={progress}
                    color="from-blue-500 via-indigo-500 to-cyan-400"
                    height="h-2.5"
                  />

                  <div className="flex justify-between text-xs text-gray-500 mt-3">
                    <span>Target</span>
                    <span>
                      <AnimatedNumber value={goal.target} currency />
                    </span>
                  </div>

                  {progress >= 100 && (
                    <div className="flex items-center gap-2 mt-4 text-green-400 text-xs animate-[savingsFade_0.5s_ease-out]">
                      <Trophy size={15} />
                      Goal Completed!
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {goals.length === 0 && !loading && (
            <div className="text-center py-8 text-gray-400 text-sm">
              No savings goals yet. Create your first goal below.
            </div>
          )}
        </div>

        {/* CREATE NEW GOAL */}

        <div className="bg-[#0c203b] border border-white/10 rounded-2xl p-5 sm:p-6 mb-8 hover:border-indigo-400/20 transition-all duration-500">

          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-xl bg-indigo-500/15 flex items-center justify-center">
              <Target size={22} className="text-indigo-400" />
            </div>

            <div>
              <h2 className="font-bold text-lg">
                Create New Savings Goal
              </h2>

              <p className="text-gray-400 text-xs mt-1">
                Set a target and start planning your future.
              </p>
            </div>
          </div>

          <form onSubmit={handleGoalSubmit} className="space-y-5">

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Goal Name
                </label>

                <input
                  type="text"
                  name="title"
                  value={goalData.title}
                  onChange={handleGoalChange}
                  placeholder="e.g. Buy a Car"
                  required
                  className="w-full bg-[#172d49] border border-white/10 rounded-xl py-3 px-4 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Target Amount
                </label>

                <input
                  type="number"
                  name="target"
                  value={goalData.target}
                  onChange={handleGoalChange}
                  placeholder="Enter target"
                  min="1"
                  required
                  className="w-full bg-[#172d49] border border-white/10 rounded-xl py-3 px-4 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Target Date
                </label>

                <input
                  type="date"
                  name="deadline"
                  value={goalData.deadline}
                  onChange={handleGoalChange}
                  required
                  className="w-full bg-[#172d49] border border-white/10 rounded-xl py-3 px-4 text-sm text-gray-300 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition [color-scheme:dark]"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Category
                </label>

                <select
                  name="category"
                  value={goalData.category}
                  onChange={handleGoalChange}
                  className="w-full bg-[#172d49] border border-white/10 rounded-xl py-3 px-4 text-sm text-gray-300 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
                >
                  <option value="Personal">Personal</option>
                  <option value="Travel">Travel</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Home">Home</option>
                  <option value="Vehicle">Vehicle</option>
                  <option value="Education">Education</option>
                </select>
              </div>
            </div>

            {goalError && (
              <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                {goalError}
              </p>
            )}

            <button
              type="submit"
              disabled={goalLoading || loading}
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold px-6 py-3 rounded-xl shadow-lg shadow-blue-600/20 hover:-translate-y-1 active:scale-[0.98] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus size={18} />
              {goalLoading ? "Creating..." : "Create Savings Goal"}
            </button>
          </form>
        </div>

        {/* RECENT SAVINGS */}

        <div className="bg-[#0c203b] border border-white/10 rounded-2xl p-5 sm:p-6 mb-8 hover:border-blue-400/20 transition-all duration-500">

          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
            <div>
              <h2 className="text-lg font-bold">Recent Savings</h2>

              <p className="text-gray-400 text-xs mt-1">
                Your latest savings transactions.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-400">
              <Clock size={16} className="text-blue-400" />
              Latest Records
            </div>
          </div>

          {/* FILTER */}

          <div className="flex flex-wrap gap-2 mb-5">
            <button
              onClick={() => setActiveTab("all")}
              className={`px-4 py-2 rounded-lg text-xs font-medium transition-all duration-300 ${
                activeTab === "all"
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                  : "bg-[#172d49] text-gray-400 hover:text-white hover:bg-[#203b5b]"
              }`}
            >
              All Savings
            </button>

            <button
              onClick={() => setActiveTab("thisMonth")}
              className={`px-4 py-2 rounded-lg text-xs font-medium transition-all duration-300 ${
                activeTab === "thisMonth"
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                  : "bg-[#172d49] text-gray-400 hover:text-white hover:bg-[#203b5b]"
              }`}
            >
              This Month
            </button>
          </div>

          {filteredSavings.length === 0 ? (
            <div className="text-center py-12">
              <PiggyBank size={35} className="mx-auto text-gray-500 mb-3" />

              <p className="text-gray-300 font-medium">
                No savings records found
              </p>

              <p className="text-gray-500 text-xs mt-2">
                Add your savings using the form above.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">

                <thead>
                  <tr className="border-b border-white/10 text-gray-500 text-xs">
                    <th className="py-4 font-medium">SAVINGS DETAILS</th>
                    <th className="py-4 font-medium">GOAL</th>
                    <th className="py-4 font-medium">DATE</th>
                    <th className="py-4 font-medium">AMOUNT</th>
                    <th className="py-4 font-medium text-right">ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredSavings.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b border-white/5 hover:bg-[#172d49]/60 hover:translate-x-1 transition-all duration-300"
                    >
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-blue-500/15 flex items-center justify-center">
                            <PiggyBank size={19} className="text-blue-400" />
                          </div>

                          <div>
                            <p className="text-sm font-medium">
                              {item.title}
                            </p>

                            <p className="text-xs text-gray-500 mt-1">
                              {item.description || "Savings contribution"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 text-sm text-gray-400">
                        {item.goal}
                      </td>

                      <td className="py-4 text-sm text-gray-400">
                        {item.date}
                      </td>

                      <td className="py-4 text-sm font-semibold text-blue-400 whitespace-nowrap">
                        +{formatAmount(item.amount)}
                      </td>

                      <td className="py-4 text-right">
                        <button
                          onClick={() => deleteSaving(item.id)}
                          title="Delete saving"
                          className="p-2 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 hover:scale-110 transition-all duration-300"
                        >
                          <Trash2 size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </main>

      {/* ANIMATION STYLES */}

      <style>{`
        @keyframes savingsFade {
          from {
            opacity: 0;
            transform: translateY(24px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes savingsFloat {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-8px);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Savings;
