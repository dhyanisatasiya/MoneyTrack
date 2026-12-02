
import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";

import {
  Wallet,
  TrendingUp,
  Plus,
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Briefcase,
  Laptop,
  Gift,
  CreditCard,
  IndianRupee,
  FileText,
  CheckCircle2,
  X,
  Sparkles,
  Clock,
  CircleDollarSign,
  Trash2,
  ChartNoAxesCombined,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

const API_URL = (
  import.meta.env.VITE_API_URL ||
  "https://moneytrack-1jqk.onrender.com/api"
).replace(/\/$/, "");

// =====================================
// API REQUEST
// =====================================

const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
};

// =====================================
// HELPERS
// =====================================

const formatAmount = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

const formatDate = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getToday = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();

  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .split("T")[0];
};

const paymentOptions = [
  { label: "Cash", value: "cash" },
  { label: "UPI", value: "upi" },
  { label: "Bank Transfer", value: "bank" },
  { label: "Credit Card", value: "credit_card" },
  { label: "Debit Card", value: "debit_card" },
  { label: "Other", value: "other" },
];

// =====================================
// COUNT UP ANIMATION
// =====================================

const CountUp = ({ value = 0, format = true, duration = 1400 }) => {
  const [count, setCount] = useState(0);
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;

    let startTime = null;
    let frame;

    const target = Number(value) || 0;

    const animate = (time) => {
      if (!startTime) startTime = time;

      const progress = Math.min((time - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 4);

      setCount(Math.floor(target * ease));

      if (progress < 1) {
        frame = requestAnimationFrame(animate);
      } else {
        setCount(target);
      }
    };

    frame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frame);
  }, [value, visible, duration]);

  return (
    <span ref={ref} className="inline-block tabular-nums">
      {format ? formatAmount(count) : count}
    </span>
  );
};

// =====================================
// SCROLL REVEAL
// =====================================

const Reveal = ({ children, className = "", delay = 0 }) => {
  const [show, setShow] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShow(true);
          observer.unobserve(element);
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`${className} transition-all duration-700 ease-out ${
        show ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
      }`}
    >
      {children}
    </div>
  );
};

// =====================================
// INCOME PAGE
// =====================================

const Income = () => {
  const [formData, setFormData] = useState({
    title: "",
    amount: "",
    category: "",
    source: "",
    payment: "cash",
    date: getToday(),
    description: "",
  });

  const [incomes, setIncomes] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // -----------------------------------
  // FETCH ACTIVE INCOME CATEGORIES
  // -----------------------------------

  const fetchCategories = useCallback(async () => {
    const response = await apiRequest(
      "/categories/active?type=income"
    );

    const categoryList =
      response.categories ||
      response.data ||
      [];

    const incomeCategories = Array.isArray(categoryList)
      ? categoryList.filter(
          (item) =>
            item.type === "income" &&
            item.isActive === true
        )
      : [];

    setCategories(incomeCategories);

    console.log("Income Categories:", incomeCategories);
  }, []);

  // -----------------------------------
  // FETCH CLIENT INCOMES
  // -----------------------------------

  const fetchIncomes = useCallback(async () => {
    const response = await apiRequest("/transactions/my");

    const transactionList =
      response.transactions ||
      response.data ||
      [];

    const incomeList = Array.isArray(transactionList)
      ? transactionList.filter((item) => item.type === "income")
      : [];

    setIncomes(incomeList);
  }, []);

  // -----------------------------------
  // LOAD PAGE DATA
  // -----------------------------------

  const loadPageData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      if (!localStorage.getItem("token")) {
        window.location.href = "/login";
        return;
      }

      await Promise.all([
        fetchCategories(),
        fetchIncomes(),
      ]);
    } catch (err) {
      console.error("Income loading error:", err);
      setError(err.message || "Unable to load income data.");
    } finally {
      setLoading(false);
    }
  }, [fetchCategories, fetchIncomes]);

  useEffect(() => {
    loadPageData();
  }, [loadPageData]);

  // -----------------------------------
  // FORM CHANGE
  // -----------------------------------

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  // -----------------------------------
  // INCOME CALCULATIONS
  // -----------------------------------

  const totalIncome = incomes.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  );

  const currentMonth = new Date().toISOString().slice(0, 7);

  const monthlyIncome = incomes
    .filter((item) => {
      return (
        item.date &&
        new Date(item.date).toISOString().slice(0, 7) === currentMonth
      );
    })
    .reduce((total, item) => total + Number(item.amount || 0), 0);

  const averageIncome = incomes.length
    ? Math.round(totalIncome / incomes.length)
    : 0;

  // -----------------------------------
  // CATEGORY AMOUNTS
  // -----------------------------------

  const getCategoryAmount = (categoryId) => {
    return incomes
      .filter((item) => {
        const id =
          typeof item.category === "object"
            ? item.category?._id
            : item.category;

        return String(id) === String(categoryId);
      })
      .reduce((total, item) => total + Number(item.amount || 0), 0);
  };

  const getCategoryPercentage = (amount) => {
    if (!totalIncome) return 0;

    return Math.round((amount / totalIncome) * 100);
  };

  // -----------------------------------
  // ADD INCOME
  // -----------------------------------

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !formData.title.trim() ||
      !formData.amount ||
      !formData.category ||
      !formData.payment ||
      !formData.date
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (Number(formData.amount) <= 0) {
      setError("Please enter a valid income amount.");
      return;
    }

    try {
      setSaving(true);

      const description = [
        formData.description.trim(),
        formData.source ? `Source: ${formData.source}` : "",
      ]
        .filter(Boolean)
        .join("\n");

      const payload = {
        title: formData.title.trim(),
        amount: Number(formData.amount),
        type: "income",
        category: formData.category,
        date: formData.date,
        paymentMethod: formData.payment,
        description,
      };

      await apiRequest("/transactions", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      await fetchIncomes();

      setFormData({
        title: "",
        amount: "",
        category: "",
        source: "",
        payment: "cash",
        date: getToday(),
        description: "",
      });

      setSuccess("Income added successfully!");
    } catch (err) {
      console.error("Add income error:", err);
      setError(err.message || "Failed to add income.");
    } finally {
      setSaving(false);
    }
  };

  // -----------------------------------
  // RESET FORM
  // -----------------------------------

  const resetForm = () => {
    setFormData({
      title: "",
      amount: "",
      category: "",
      source: "",
      payment: "cash",
      date: getToday(),
      description: "",
    });

    setError("");
    setSuccess("");
  };

  // -----------------------------------
  // DELETE INCOME
  // -----------------------------------

  const deleteIncome = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this income?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError("");
      setSuccess("");

      await apiRequest(`/transactions/my/${id}`, {
        method: "DELETE",
      });

      setIncomes((prev) =>
        prev.filter((item) => item._id !== id)
      );

      setSuccess("Income deleted successfully!");
    } catch (err) {
      console.error("Delete income error:", err);
      setError(err.message || "Failed to delete income.");
    } finally {
      setDeletingId(null);
    }
  };

  // -----------------------------------
  // CATEGORY ICON
  // -----------------------------------

  const getCategoryIcon = (name = "") => {
    const category = name.toLowerCase();

    if (category.includes("salary") || category.includes("job")) {
      return Briefcase;
    }

    if (category.includes("freelance")) {
      return Laptop;
    }

    if (category.includes("investment")) {
      return ChartNoAxesCombined;
    }

    if (category.includes("gift")) {
      return Gift;
    }

    return Wallet;
  };

  const categoryColors = [
    { color: "text-blue-400", bg: "bg-blue-500/15" },
    { color: "text-purple-400", bg: "bg-purple-500/15" },
    { color: "text-green-400", bg: "bg-green-500/15" },
    { color: "text-pink-400", bg: "bg-pink-500/15" },
    { color: "text-cyan-400", bg: "bg-cyan-500/15" },
  ];

  // -----------------------------------
  // PAYMENT LABEL
  // -----------------------------------

  const getPaymentLabel = (value) => {
    return (
      paymentOptions.find((item) => item.value === value)?.label ||
      value ||
      "-"
    );
  };

  // -----------------------------------
  // LOADING SCREEN
  // -----------------------------------

  if (loading) {
    return (
      <div className="min-h-screen bg-[#061326] flex items-center justify-center text-white">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-300">Loading income records...</p>
        </div>
      </div>
    );
  }

  // -----------------------------------
  // MAIN UI
  // -----------------------------------

  return (
    <div className="min-h-screen bg-[#061326] text-white overflow-hidden">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* HEADER */}

        <Reveal className="flex flex-col sm:flex-row justify-between sm:items-center gap-5 mb-8">
          <div>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 text-gray-400 hover:text-blue-400 text-sm mb-4 transition hover:-translate-x-1"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </Link>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-green-500/15 flex items-center justify-center">
                <TrendingUp size={25} className="text-green-400" />
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-bold">
                  Add <span className="text-blue-400">Income</span>
                </h1>

                <p className="text-gray-400 text-sm mt-1">
                  Record and manage your earnings.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-400 bg-[#10243d] border border-white/10 rounded-xl px-4 py-3">
            <CalendarDays size={17} className="text-blue-400" />

            {new Date().toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </div>
        </Reveal>

        {/* ALERTS */}

        {(success || error) && (
          <div
            className={`flex items-center justify-between gap-3 rounded-xl p-4 mb-6 border ${
              success
                ? "bg-green-500/10 border-green-500/30 text-green-400"
                : "bg-red-500/10 border-red-500/30 text-red-400"
            }`}
          >
            <div className="flex items-center gap-3">
              {success ? (
                <CheckCircle2 size={22} />
              ) : (
                <AlertCircle size={22} />
              )}

              <div>
                <p className="font-semibold text-sm">
                  {success || error}
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                setSuccess("");
                setError("");
              }}
              className="hover:rotate-90 transition"
            >
              <X size={19} />
            </button>
          </div>
        )}

        {/* SUMMARY CARDS */}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">

          <Reveal>
            <div className="group relative overflow-hidden bg-[#0c203b] border border-white/10 rounded-2xl p-5 hover:border-green-400/40 hover:-translate-y-2 hover:shadow-xl transition duration-500">
              <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full bg-green-500/10 blur-2xl" />

              <div className="relative">
                <div className="flex justify-between items-center mb-5">
                  <div className="w-12 h-12 bg-green-500/15 rounded-xl flex items-center justify-center">
                    <Wallet size={24} className="text-green-400" />
                  </div>

                  <ArrowUpRight size={20} className="text-green-400" />
                </div>

                <p className="text-gray-400 text-sm">Total Income</p>

                <h2 className="text-2xl font-bold mt-2">
                  <CountUp value={totalIncome} />
                </h2>

                <p className="text-gray-500 text-xs mt-2">
                  All recorded income
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={150}>
            <div className="group relative overflow-hidden bg-[#0c203b] border border-white/10 rounded-2xl p-5 hover:border-blue-400/40 hover:-translate-y-2 hover:shadow-xl transition duration-500">
              <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full bg-blue-500/10 blur-2xl" />

              <div className="relative">
                <div className="flex justify-between items-center mb-5">
                  <div className="w-12 h-12 bg-blue-500/15 rounded-xl flex items-center justify-center">
                    <CalendarDays size={24} className="text-blue-400" />
                  </div>

                  <TrendingUp size={20} className="text-blue-400" />
                </div>

                <p className="text-gray-400 text-sm">This Month</p>

                <h2 className="text-2xl font-bold mt-2">
                  <CountUp value={monthlyIncome} />
                </h2>

                <p className="text-gray-500 text-xs mt-2">
                  Income received this month
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={300}>
            <div className="group relative overflow-hidden bg-[#0c203b] border border-white/10 rounded-2xl p-5 hover:border-purple-400/40 hover:-translate-y-2 hover:shadow-xl transition duration-500">
              <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full bg-purple-500/10 blur-2xl" />

              <div className="relative">
                <div className="flex justify-between items-center mb-5">
                  <div className="w-12 h-12 bg-purple-500/15 rounded-xl flex items-center justify-center">
                    <CircleDollarSign size={24} className="text-purple-400" />
                  </div>

                  <Sparkles size={20} className="text-purple-400" />
                </div>

                <p className="text-gray-400 text-sm">Total Transactions</p>

                <h2 className="text-2xl font-bold mt-2">
                  <CountUp value={incomes.length} format={false} />
                </h2>

                <p className="text-gray-500 text-xs mt-2">
                  Total income records
                </p>
              </div>
            </div>
          </Reveal>
        </div>

        {/* FORM + SIDE INFORMATION */}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">

          {/* FORM */}

          <Reveal className="lg:col-span-2">
            <div className="bg-[#0c203b] border border-white/10 rounded-2xl p-5 sm:p-7 shadow-xl">

              <div className="flex items-center gap-3 mb-7">
                <div className="w-11 h-11 rounded-xl bg-blue-500/15 flex items-center justify-center">
                  <Plus size={23} className="text-blue-400" />
                </div>

                <div>
                  <h2 className="text-lg font-bold">Income Details</h2>

                  <p className="text-gray-400 text-xs mt-1">
                    Enter the details of your new income.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">

                {/* TITLE + AMOUNT */}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm text-gray-300 mb-2">
                      Income Title <span className="text-red-400">*</span>
                    </label>

                    <div className="relative">
                      <FileText size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />

                      <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        placeholder="e.g. Monthly Salary"
                        required
                        className="w-full bg-[#172d49] border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-300 mb-2">
                      Income Amount <span className="text-red-400">*</span>
                    </label>

                    <div className="relative">
                      <IndianRupee size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-green-400" />

                      <input
                        type="number"
                        name="amount"
                        value={formData.amount}
                        onChange={handleChange}
                        placeholder="Enter amount"
                        min="1"
                        required
                        className="w-full bg-[#172d49] border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                  </div>
                </div>

                {/* CATEGORY + SOURCE */}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm text-gray-300 mb-2">
                      Income Category <span className="text-red-400">*</span>
                    </label>

                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      required
                      className="w-full bg-[#172d49] border border-white/10 rounded-xl py-3.5 px-4 text-sm text-gray-300 outline-none focus:border-blue-500"
                    >
                      <option value="">Select Category</option>

                      {categories.map((category) => (
                        <option
                          key={category._id}
                          value={category._id}
                        >
                          {category.name}
                        </option>
                      ))}
                    </select>

                    {categories.length === 0 && (
                      <p className="text-amber-400 text-xs mt-2">
                        No income categories found. Add income categories first.
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm text-gray-300 mb-2">
                      Income Source
                    </label>

                    <select
                      name="source"
                      value={formData.source}
                      onChange={handleChange}
                      className="w-full bg-[#172d49] border border-white/10 rounded-xl py-3.5 px-4 text-sm text-gray-300 outline-none focus:border-blue-500"
                    >
                      <option value="">Select Source</option>

                      {[
                        "Job",
                        "Freelancing",
                        "Business",
                        "Investment",
                        "Personal",
                        "Other",
                      ].map((source) => (
                        <option key={source} value={source}>
                          {source}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* PAYMENT + DATE */}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm text-gray-300 mb-2">
                      Payment Method <span className="text-red-400">*</span>
                    </label>

                    <div className="relative">
                      <CreditCard size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />

                      <select
                        name="payment"
                        value={formData.payment}
                        onChange={handleChange}
                        required
                        className="w-full bg-[#172d49] border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm text-gray-300 outline-none focus:border-blue-500"
                      >
                        {paymentOptions.map((item) => (
                          <option key={item.value} value={item.value}>
                            {item.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-300 mb-2">
                      Income Date <span className="text-red-400">*</span>
                    </label>

                    <div className="relative">
                      <CalendarDays size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />

                      <input
                        type="date"
                        name="date"
                        value={formData.date}
                        onChange={handleChange}
                        required
                        className="w-full bg-[#172d49] border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm text-gray-300 outline-none focus:border-blue-500 [color-scheme:dark]"
                      />
                    </div>
                  </div>
                </div>

                {/* DESCRIPTION */}

                <div>
                  <label className="block text-sm text-gray-300 mb-2">
                    Description
                  </label>

                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Add some details about this income..."
                    className="w-full bg-[#172d49] border border-white/10 rounded-xl py-3 px-4 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 resize-none"
                  />
                </div>

                {/* BUTTONS */}

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={saving || categories.length === 0}
                    className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl shadow-lg transition duration-300"
                  >
                    {saving ? (
                      <>
                        <RefreshCw size={18} className="animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Plus size={19} />
                        Add Income
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={resetForm}
                    className="sm:w-32 border border-white/15 bg-[#172d49] hover:bg-[#203b5b] text-gray-300 font-medium py-3.5 rounded-xl transition"
                  >
                    Reset
                  </button>
                </div>
              </form>
            </div>
          </Reveal>

          {/* RIGHT SIDE */}

          <div className="space-y-5">

            <Reveal delay={150}>
              <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 to-[#102d59] rounded-2xl p-6">
                <div className="absolute -right-12 -top-12 w-40 h-40 bg-white/10 rounded-full blur-2xl" />

                <div className="relative z-10">
                  <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center mb-5">
                    <Sparkles size={24} />
                  </div>

                  <h3 className="text-xl font-bold mb-2">
                    Smart Money Tip
                  </h3>

                  <p className="text-blue-100 text-sm leading-6">
                    Track every source of income to understand your earning
                    patterns and make smarter financial decisions.
                  </p>

                  <div className="flex items-center gap-2 text-xs text-blue-100 mt-6">
                    <CheckCircle2 size={16} />
                    Stay organized. Save smarter.
                  </div>
                </div>
              </div>
            </Reveal>

            {/* CATEGORY SUMMARY */}

            <Reveal delay={250}>
              <div className="bg-[#0c203b] border border-white/10 rounded-2xl p-5">
                <h3 className="font-bold mb-5">Income Categories</h3>

                {categories.length === 0 ? (
                  <p className="text-gray-500 text-sm">
                    No categories available.
                  </p>
                ) : (
                  <div className="space-y-5">
                    {categories.map((category, index) => {
                      const Icon = getCategoryIcon(category.name);
                      const amount = getCategoryAmount(category._id);
                      const percentage = getCategoryPercentage(amount);
                      const color =
                        categoryColors[index % categoryColors.length];

                      return (
                        <div key={category._id}>
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color.bg} ${color.color}`}>
                              <Icon size={19} />
                            </div>

                            <div className="flex-1 min-w-0">
                              <p className="text-sm text-gray-300">
                                {category.name}
                              </p>

                              <p className="text-xs text-gray-500 mt-1">
                                {percentage}% of total
                              </p>
                            </div>

                            <span className="text-sm text-gray-400 font-semibold whitespace-nowrap">
                              {formatAmount(amount)}
                            </span>
                          </div>

                          <div className="w-full h-1.5 bg-[#172d49] rounded-full mt-3 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-400 transition-all duration-1000"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </Reveal>

            {/* RECORDS */}

            <Reveal delay={350}>
              <div className="bg-[#0c203b] border border-white/10 rounded-2xl p-5 hover:border-green-400/30 transition">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-500/15 flex items-center justify-center">
                    <CheckCircle2 size={20} className="text-green-400" />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold">Secure Records</h3>

                    <p className="text-gray-500 text-xs mt-1">
                      Your income is saved to your account.
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        {/* RECENT INCOME */}

        <Reveal>
          <div className="bg-[#0c203b] border border-white/10 rounded-2xl p-5 sm:p-6 mb-8">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
              <div>
                <h2 className="text-lg font-bold">Recent Income</h2>

                <p className="text-gray-400 text-xs mt-1">
                  Your latest income transactions
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-400">
                <Clock size={16} className="text-blue-400" />
                Latest Records
              </div>
            </div>

            {incomes.length === 0 ? (
              <div className="text-center py-12">
                <Wallet size={35} className="mx-auto text-gray-500 mb-3" />

                <p className="text-gray-300 font-medium">
                  No income records yet
                </p>

                <p className="text-gray-500 text-xs mt-2">
                  Add your first income using the form above.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] text-left">
                  <thead>
                    <tr className="border-b border-white/10 text-gray-500 text-xs">
                      <th className="py-4 font-medium">INCOME DETAILS</th>
                      <th className="py-4 font-medium">CATEGORY</th>
                      <th className="py-4 font-medium">DATE</th>
                      <th className="py-4 font-medium">PAYMENT</th>
                      <th className="py-4 font-medium">AMOUNT</th>
                      <th className="py-4 font-medium text-right">ACTION</th>
                    </tr>
                  </thead>

                  <tbody>
                    {incomes.map((item) => {
                      const categoryName =
                        typeof item.category === "object"
                          ? item.category?.name
                          : categories.find(
                              (category) =>
                                category._id === item.category
                            )?.name || "Category";

                      return (
                        <tr
                          key={item._id}
                          className="border-b border-white/5 hover:bg-[#172d49]/60 transition"
                        >
                          <td className="py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-green-500/15 flex items-center justify-center">
                                <TrendingUp size={19} className="text-green-400" />
                              </div>

                              <div>
                                <span className="text-sm font-medium">
                                  {item.title}
                                </span>

                                {item.description && (
                                  <p className="text-gray-500 text-xs mt-1 max-w-[220px] truncate">
                                    {item.description}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>

                          <td className="py-4 text-sm text-gray-400">
                            {categoryName}
                          </td>

                          <td className="py-4 text-sm text-gray-400">
                            {formatDate(item.date)}
                          </td>

                          <td className="py-4 text-sm text-gray-400">
                            {getPaymentLabel(item.paymentMethod)}
                          </td>

                          <td className="py-4 text-sm font-semibold text-green-400 whitespace-nowrap">
                            +{formatAmount(item.amount)}
                          </td>

                          <td className="py-4 text-right">
                            <button
                              onClick={() => deleteIncome(item._id)}
                              disabled={deletingId === item._id}
                              title="Delete income"
                              className="p-2 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 disabled:opacity-50 transition"
                            >
                              {deletingId === item._id ? (
                                <RefreshCw size={17} className="animate-spin" />
                              ) : (
                                <Trash2 size={17} />
                              )}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </Reveal>
      </main>
    </div>
  );
};

export default Income;
