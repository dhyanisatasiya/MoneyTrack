
import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";

import {
  Wallet,
  TrendingDown,
  Plus,
  ArrowLeft,
  ArrowDownRight,
  CalendarDays,
  ShoppingBag,
  Home,
  Car,
  HeartPulse,
  GraduationCap,
  CreditCard,
  IndianRupee,
  FileText,
  CheckCircle2,
  X,
  Sparkles,
  Clock,
  CircleDollarSign,
  Trash2,
  Receipt,
  Zap,
  Plane,
  Shirt,
  Film
} from "lucide-react";

// =====================================
// COUNT UP ANIMATION COMPONENT
// =====================================

const CountUp = ({ value = 0, formatAmount, duration = 1600 }) => {
  const [count, setCount] = useState(0);
  const [visible, setVisible] = useState(false);
  const elementRef = useRef(null);

  useEffect(() => {
    const element = elementRef.current;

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

    setCount(0);

    const animate = (time) => {
      if (!startTime) startTime = time;

      const progress = Math.min(
        (time - startTime) / duration,
        1
      );

      const easeOut = 1 - Math.pow(1 - progress, 4);

      setCount(Math.floor(value * easeOut));

      if (progress < 1) {
        frame = requestAnimationFrame(animate);
      } else {
        setCount(value);
      }
    };

    frame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frame);
  }, [value, visible, duration]);

  return (
    <span ref={elementRef} className="inline-block tabular-nums">
      {formatAmount(count)}
    </span>
  );
};

// =====================================
// SCROLL REVEAL COMPONENT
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
      className={`${className} transition-all duration-700 ease-out ${
        show
          ? "opacity-100 translate-y-0"
          : "opacity-0 translate-y-10"
      }`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
};

// =====================================
// EXPENSE PAGE
// =====================================

const Expense = () => {

  // =====================================
  // STATES
  // =====================================

  const [formData, setFormData] = useState({
    title: "",
    amount: "",
    category: "",
    payment: "",
    date: new Date().toISOString().split("T")[0],
    description: ""
  });

  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // =====================================
  // API CONFIGURATION
  // =====================================

  const API_URL = (
    import.meta.env.VITE_API_URL ||
    "https://moneytrack-1jqk.onrender.com/api"
  ).replace(/\/$/, "");

  const apiRequest = async (endpoint, options = {}) => {
    const token = localStorage.getItem("token");

    if (!token) {
      throw new Error("Please login first.");
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers
      }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.message || data.error || "Something went wrong."
      );
    }

    return data;
  };

  // =====================================
  // FETCH EXPENSES
  // =====================================

  const fetchExpenses = async () => {
    try {
      const response = await apiRequest("/transactions/my");

      const transactions =
        response.transactions ||
        response.data ||
        response;

      const expenseRecords = Array.isArray(transactions)
        ? transactions.filter(
            item => item.type?.toLowerCase() === "expense"
          )
        : [];

      setExpenses(expenseRecords);

      console.log("Expense Transactions:", expenseRecords);

    } catch (err) {
      console.error("Fetch Expenses Error:", err);
      throw err;
    }
  };

  // =====================================
  // FETCH EXPENSE CATEGORIES
  // =====================================

  const fetchCategories = async () => {
    try {
      const response = await apiRequest(
        "/categories/active?type=expense"
      );

      const categoryRecords =
        response.categories ||
        response.data ||
        [];

      const expenseCategories = Array.isArray(categoryRecords)
        ? categoryRecords.filter(
            category =>
              !category.type ||
              category.type.toLowerCase() === "expense"
          )
        : [];

      setCategories(expenseCategories);

      console.log("Expense Categories:", expenseCategories);

    } catch (err) {
      console.error("Fetch Expense Categories Error:", err);
      throw err;
    }
  };

  // =====================================
  // LOAD DATA ON PAGE OPEN
  // =====================================

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError("");

      try {
        await Promise.all([
          fetchExpenses(),
          fetchCategories()
        ]);
      } catch (err) {
        setError(err.message || "Unable to load expense data.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // =====================================
  // PAYMENT METHODS
  // =====================================

  const payments = [
    { label: "Cash", value: "cash" },
    { label: "UPI", value: "upi" },
    { label: "Bank Transfer", value: "bank" },
    { label: "Credit Card", value: "credit_card" },
    { label: "Debit Card", value: "debit_card" },
    { label: "Other", value: "other" }
  ];

  // =====================================
  // FORM CHANGE
  // =====================================

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });

    setError("");
  };

  // =====================================
  // FORMAT AMOUNT
  // =====================================

  const formatAmount = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  // =====================================
  // CATEGORY NAME
  // =====================================

  const getCategoryName = (category) => {
    if (!category) return "Other";

    if (typeof category === "object") {
      return category.name || "Other";
    }

    const foundCategory = categories.find(
      item => String(item._id) === String(category)
    );

    return foundCategory?.name || "Other";
  };

  // =====================================
  // PAYMENT LABEL
  // =====================================

  const getPaymentLabel = (payment) => {
    const paymentLabels = {
      cash: "Cash",
      upi: "UPI",
      bank: "Bank Transfer",
      bank_transfer: "Bank Transfer",
      credit_card: "Credit Card",
      debit_card: "Debit Card",
      other: "Other"
    };

    return paymentLabels[payment] || payment || "Other";
  };

  // =====================================
  // FORMAT DATE
  // =====================================

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  // =====================================
  // CALCULATIONS
  // =====================================

  const totalExpense = expenses.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  );

  const currentMonth = new Date().toISOString().slice(0, 7);

  const monthlyExpense = expenses
    .filter(item => {
      const itemDate = item.date
        ? new Date(item.date).toISOString().slice(0, 7)
        : "";

      return itemDate === currentMonth;
    })
    .reduce(
      (total, item) => total + Number(item.amount || 0),
      0
    );

  const averageExpense = expenses.length
    ? Math.round(totalExpense / expenses.length)
    : 0;

  // =====================================
  // ADD EXPENSE
  // =====================================

  const handleSubmit = async (e) => {
    e.preventDefault();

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
      setError("Please enter a valid expense amount.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const payload = {
        title: formData.title.trim(),
        amount: Number(formData.amount),
        type: "expense",
        category: formData.category,
        date: formData.date,
        paymentMethod: formData.payment,
        description: formData.description.trim()
      };

      await apiRequest("/transactions", {
        method: "POST",
        body: JSON.stringify(payload)
      });

      await fetchExpenses();

      setFormData({
        title: "",
        amount: "",
        category: "",
        payment: "",
        date: new Date().toISOString().split("T")[0],
        description: ""
      });

      setSuccess(true);

      setTimeout(() => {
        setSuccess(false);
      }, 3000);

    } catch (err) {
      console.error("Add Expense Error:", err);
      setError(err.message || "Expense could not be added.");
    } finally {
      setSubmitting(false);
    }
  };

  // =====================================
  // RESET FORM
  // =====================================

  const resetForm = () => {
    setFormData({
      title: "",
      amount: "",
      category: "",
      payment: "",
      date: new Date().toISOString().split("T")[0],
      description: ""
    });

    setError("");
  };

  // =====================================
  // DELETE EXPENSE
  // =====================================

  const deleteExpense = async (id) => {
    if (!window.confirm("Are you sure you want to delete this expense?")) {
      return;
    }

    try {
      setDeletingId(id);
      setError("");

      await apiRequest(`/transactions/my/${id}`, {
        method: "DELETE"
      });

      setExpenses(prev =>
        prev.filter(item => item._id !== id)
      );

    } catch (err) {
      console.error("Delete Expense Error:", err);
      setError(err.message || "Unable to delete expense.");
    } finally {
      setDeletingId(null);
    }
  };

  // =====================================
  // CATEGORY ICONS
  // =====================================

  const getCategoryIcon = (category) => {
    const icons = {
      "Food & Grocery": ShoppingBag,
      Housing: Home,
      Transportation: Car,
      Shopping: Shirt,
      Healthcare: HeartPulse,
      Education: GraduationCap,
      Entertainment: Film,
      "Bills & Utilities": Zap,
      Travel: Plane,
      Other: Receipt
    };

    return icons[category] || Receipt;
  };

  // =====================================
  // CATEGORY COLORS
  // =====================================

  const getCategoryStyle = (category) => {
    const colors = {
      "Food & Grocery": {
        color: "text-blue-400",
        bg: "bg-blue-500/15"
      },
      Housing: {
        color: "text-indigo-400",
        bg: "bg-indigo-500/15"
      },
      Transportation: {
        color: "text-cyan-400",
        bg: "bg-cyan-500/15"
      },
      Shopping: {
        color: "text-pink-400",
        bg: "bg-pink-500/15"
      },
      Healthcare: {
        color: "text-red-400",
        bg: "bg-red-500/15"
      },
      Education: {
        color: "text-yellow-400",
        bg: "bg-yellow-500/15"
      },
      Entertainment: {
        color: "text-purple-400",
        bg: "bg-purple-500/15"
      },
      "Bills & Utilities": {
        color: "text-orange-400",
        bg: "bg-orange-500/15"
      },
      Travel: {
        color: "text-green-400",
        bg: "bg-green-500/15"
      }
    };

    return colors[category] || {
      color: "text-gray-400",
      bg: "bg-gray-500/15"
    };
  };

  // =====================================
  // DYNAMIC CATEGORY DATA
  // ALL ACTIVE EXPENSE CATEGORIES
  // =====================================

  const categoryData = categories.map(category => ({
    name: category.name,
    icon: getCategoryIcon(category.name),
    ...getCategoryStyle(category.name)
  }));

  // =====================================
  // CATEGORY AMOUNT
  // =====================================

  const getCategoryAmount = (categoryName) => {
    return expenses
      .filter(item => {
        return (
          getCategoryName(item.category)
            .trim()
            .toLowerCase() ===
          categoryName.trim().toLowerCase()
        );
      })
      .reduce(
        (total, item) => total + Number(item.amount || 0),
        0
      );
  };

  // =====================================
  // CATEGORY PERCENTAGE
  // =====================================

  const getCategoryPercentage = (amount) => {
    if (!totalExpense) return 0;

    return Math.round((amount / totalExpense) * 100);
  };

  // =====================================
  // LOADING SCREEN
  // =====================================

  if (loading) {
    return (
      <div className="min-h-screen bg-[#061326] text-white flex flex-col items-center justify-center">

        <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>

        <p className="text-gray-400 text-sm mt-4">
          Loading your expenses...
        </p>

      </div>
    );
  }

  // =====================================
  // MAIN UI
  // =====================================

  return (
    <div className="min-h-screen bg-[#061326] text-white overflow-hidden">

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* HEADER */}

        <Reveal className="flex flex-col sm:flex-row justify-between sm:items-center gap-5 mb-8">

          <div>

            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 text-gray-400 hover:text-blue-400 text-sm mb-4 transition duration-300 hover:-translate-x-1"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </Link>

            <div className="flex items-center gap-3">

              <div className="w-12 h-12 rounded-xl bg-blue-500/15 flex items-center justify-center animate-float">
                <TrendingDown size={25} className="text-blue-400" />
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-bold">
                  Manage <span className="text-blue-400">Expenses</span>
                </h1>

                <p className="text-gray-400 text-sm mt-1">
                  Track your spending and stay in control.
                </p>
              </div>

            </div>

          </div>

          <div className="flex items-center gap-2 text-xs text-gray-400 bg-[#10243d] border border-white/10 rounded-xl px-4 py-3 hover:border-blue-400/40 transition">
            <CalendarDays size={17} className="text-blue-400" />

            {new Date().toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "long",
              year: "numeric"
            })}
          </div>

        </Reveal>

        {/* ERROR MESSAGE */}

        {error && (
          <div className="flex items-center justify-between gap-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 mb-6">
            <p className="text-sm">{error}</p>

            <button
              onClick={() => setError("")}
              className="hover:rotate-90 transition duration-300"
            >
              <X size={19} />
            </button>
          </div>
        )}

        {/* SUCCESS MESSAGE */}

        {success && (
          <div className="flex items-center justify-between gap-3 bg-green-500/10 border border-green-500/30 text-green-400 rounded-xl p-4 mb-6 animate-fade-in-up">

            <div className="flex items-center gap-3">
              <CheckCircle2 size={22} />

              <div>
                <p className="font-semibold text-sm">
                  Expense Added Successfully!
                </p>

                <p className="text-xs text-green-400/70 mt-1">
                  Your expense record has been updated.
                </p>
              </div>
            </div>

            <button
              onClick={() => setSuccess(false)}
              className="hover:rotate-90 transition duration-300"
            >
              <X size={19} />
            </button>

          </div>
        )}

        {/* SUMMARY CARDS */}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">

          {/* TOTAL EXPENSE */}

          <Reveal delay={0}>
            <div className="group relative h-full overflow-hidden bg-[#0c203b] border border-white/10 rounded-2xl p-5 hover:border-blue-400/40 hover:-translate-y-2 hover:shadow-xl hover:shadow-blue-950/30 transition duration-500">

              <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full bg-blue-500/10 blur-2xl group-hover:bg-blue-500/25 group-hover:scale-150 transition duration-700"></div>

              <div className="relative">

                <div className="flex justify-between items-center mb-5">
                  <div className="w-12 h-12 bg-blue-500/15 rounded-xl flex items-center justify-center group-hover:rotate-12 group-hover:scale-110 transition duration-300">
                    <Wallet size={24} className="text-blue-400" />
                  </div>

                  <ArrowDownRight size={20} className="text-blue-400 group-hover:translate-x-1 group-hover:translate-y-1 transition" />
                </div>

                <p className="text-gray-400 text-sm">
                  Total Expenses
                </p>

                <h2 className="text-2xl font-bold mt-2">
                  <CountUp
                    value={totalExpense}
                    formatAmount={formatAmount}
                  />
                </h2>

                <p className="text-gray-500 text-xs mt-2">
                  All recorded expenses
                </p>

              </div>
            </div>
          </Reveal>

          {/* MONTHLY EXPENSE */}

          <Reveal delay={150}>
            <div className="group relative h-full overflow-hidden bg-[#0c203b] border border-white/10 rounded-2xl p-5 hover:border-indigo-400/40 hover:-translate-y-2 hover:shadow-xl hover:shadow-indigo-950/30 transition duration-500">

              <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full bg-indigo-500/10 blur-2xl group-hover:bg-indigo-500/25 group-hover:scale-150 transition duration-700"></div>

              <div className="relative">

                <div className="flex justify-between items-center mb-5">
                  <div className="w-12 h-12 bg-indigo-500/15 rounded-xl flex items-center justify-center group-hover:rotate-12 group-hover:scale-110 transition duration-300">
                    <CalendarDays size={24} className="text-indigo-400" />
                  </div>

                  <TrendingDown size={20} className="text-indigo-400" />
                </div>

                <p className="text-gray-400 text-sm">
                  This Month
                </p>

                <h2 className="text-2xl font-bold mt-2">
                  <CountUp
                    value={monthlyExpense}
                    formatAmount={formatAmount}
                  />
                </h2>

                <p className="text-gray-500 text-xs mt-2">
                  Expenses recorded this month
                </p>

              </div>
            </div>
          </Reveal>

          {/* AVERAGE EXPENSE */}

          <Reveal delay={300}>
            <div className="group relative h-full overflow-hidden bg-[#0c203b] border border-white/10 rounded-2xl p-5 hover:border-cyan-400/40 hover:-translate-y-2 hover:shadow-xl hover:shadow-cyan-950/30 transition duration-500">

              <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full bg-cyan-500/10 blur-2xl group-hover:bg-cyan-500/25 group-hover:scale-150 transition duration-700"></div>

              <div className="relative">

                <div className="flex justify-between items-center mb-5">
                  <div className="w-12 h-12 bg-cyan-500/15 rounded-xl flex items-center justify-center group-hover:rotate-12 group-hover:scale-110 transition duration-300">
                    <CircleDollarSign size={24} className="text-cyan-400" />
                  </div>

                  <Sparkles size={20} className="text-cyan-400 animate-pulse" />
                </div>

                <p className="text-gray-400 text-sm">
                  Average Expense
                </p>

                <h2 className="text-2xl font-bold mt-2">
                  <CountUp
                    value={averageExpense}
                    formatAmount={formatAmount}
                  />
                </h2>

                <p className="text-gray-500 text-xs mt-2">
                  Average per transaction
                </p>

              </div>
            </div>
          </Reveal>

        </div>

        {/* MAIN CONTENT */}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">

          {/* EXPENSE FORM */}

          <Reveal className="lg:col-span-2">

            <div className="bg-[#0c203b] border border-white/10 rounded-2xl p-5 sm:p-7 shadow-xl shadow-black/10 hover:border-blue-400/20 transition duration-500">

              <div className="flex items-center gap-3 mb-7">

                <div className="w-11 h-11 rounded-xl bg-blue-500/15 flex items-center justify-center animate-float">
                  <Plus size={23} className="text-blue-400" />
                </div>

                <div>
                  <h2 className="text-lg font-bold">
                    Add New Expense
                  </h2>

                  <p className="text-gray-400 text-xs mt-1">
                    Enter your spending details below.
                  </p>
                </div>

              </div>

              <form onSubmit={handleSubmit} className="space-y-5">

                {/* TITLE + AMOUNT */}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                  <div>
                    <label className="block text-sm text-gray-300 mb-2">
                      Expense Title <span className="text-blue-400">*</span>
                    </label>

                    <div className="relative">
                      <FileText size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />

                      <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        placeholder="e.g. Grocery Shopping"
                        required
                        className="w-full bg-[#172d49] border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition duration-300"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-300 mb-2">
                      Expense Amount <span className="text-blue-400">*</span>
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
                        className="w-full bg-[#172d49] border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition duration-300"
                      />
                    </div>
                  </div>

                </div>

                {/* CATEGORY + PAYMENT */}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                  <div>
                    <label className="block text-sm text-gray-300 mb-2">
                      Expense Category <span className="text-blue-400">*</span>
                    </label>

                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      required
                      className="w-full bg-[#172d49] border border-white/10 rounded-xl py-3.5 px-4 text-sm text-gray-300 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
                    >
                      <option value="">Select Category</option>

                      {categories.map(category => (
                        <option key={category._id} value={category._id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-300 mb-2">
                      Payment Method <span className="text-blue-400">*</span>
                    </label>

                    <div className="relative">
                      <CreditCard size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />

                      <select
                        name="payment"
                        value={formData.payment}
                        onChange={handleChange}
                        required
                        className="w-full bg-[#172d49] border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm text-gray-300 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
                      >
                        <option value="">Select Payment</option>

                        {payments.map(payment => (
                          <option key={payment.value} value={payment.value}>
                            {payment.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                </div>

                {/* DATE */}

                <div>
                  <label className="block text-sm text-gray-300 mb-2">
                    Expense Date <span className="text-blue-400">*</span>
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
                    placeholder="Add some details about this expense..."
                    className="w-full bg-[#172d49] border border-white/10 rounded-xl py-3 px-4 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition resize-none"
                  ></textarea>
                </div>

                {/* BUTTONS */}

                <div className="flex flex-col sm:flex-row gap-3 pt-2">

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3.5 rounded-xl shadow-lg shadow-blue-600/20 hover:shadow-blue-500/30 hover:-translate-y-1 active:scale-95 transition duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {submitting ? (
                      "Saving Expense..."
                    ) : (
                      <>
                        <Plus size={19} />
                        Add Expense
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={resetForm}
                    className="sm:w-32 border border-white/15 bg-[#172d49] hover:bg-[#203b5b] hover:border-blue-400/40 text-gray-300 font-medium py-3.5 rounded-xl transition duration-300 active:scale-95"
                  >
                    Reset
                  </button>

                </div>

              </form>

            </div>
          </Reveal>

          {/* RIGHT SIDE */}

          <div className="space-y-5">

            {/* SMART TIP */}

            <Reveal delay={150}>
              <div className="group relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-[#172d49] rounded-2xl p-6 hover:-translate-y-1 transition duration-500">

                <div className="absolute -right-12 -top-12 w-40 h-40 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition duration-700"></div>

                <div className="relative z-10">

                  <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center mb-5 animate-float">
                    <Sparkles size={24} />
                  </div>

                  <h3 className="text-xl font-bold mb-2">
                    Smart Spending Tip
                  </h3>

                  <p className="text-blue-100 text-sm leading-6">
                    Track your daily expenses and identify where your money goes. Small savings today can build a better tomorrow.
                  </p>

                  <div className="flex items-center gap-2 text-xs text-blue-100 mt-6">
                    <CheckCircle2 size={16} />
                    Spend wisely. Save more.
                  </div>

                </div>
              </div>
            </Reveal>

            {/* DYNAMIC CATEGORY SUMMARY */}

            <Reveal delay={250}>
              <div className="bg-[#0c203b] border border-white/10 rounded-2xl p-5 hover:border-blue-400/20 transition duration-500">

                <h3 className="font-bold mb-5">
                  Expense Categories
                </h3>

                <div className="space-y-5">

                  {categoryData.map((item) => {
                    const Icon = item.icon;
                    const amount = getCategoryAmount(item.name);
                    const percentage = getCategoryPercentage(amount);

                    return (
                      <div key={item.name} className="group">

                        <div className="flex items-center gap-3">

                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${item.bg} ${item.color} group-hover:scale-110 transition duration-300`}>
                            <Icon size={19} />
                          </div>

                          <div className="flex-1 min-w-0">

                            <p className="text-sm text-gray-300 truncate">
                              {item.name}
                            </p>

                            <p className="text-xs text-gray-500 mt-1">
                              {percentage}% of total
                            </p>

                          </div>

                          <span className="text-sm text-gray-400 font-semibold whitespace-nowrap">
                            <CountUp
                              value={amount}
                              formatAmount={formatAmount}
                            />
                          </span>

                        </div>

                        <div className="w-full h-2 bg-[#263e5c] rounded-full mt-3 overflow-hidden">

                          <div
                            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-1000 ease-out"
                            style={{
                              width: `${percentage}%`
                            }}
                          ></div>

                        </div>

                      </div>
                    );
                  })}

                  {categoryData.length === 0 && (
                    <p className="text-sm text-gray-500 text-center py-4">
                      No expense categories available.
                    </p>
                  )}

                </div>

              </div>
            </Reveal>

            {/* SECURITY */}

            <Reveal delay={350}>
              <div className="bg-[#0c203b] border border-white/10 rounded-2xl p-5 hover:border-blue-400/30 transition duration-500 hover:-translate-y-1">

                <div className="flex items-center gap-3">

                  <div className="w-10 h-10 rounded-lg bg-blue-500/15 flex items-center justify-center">
                    <CheckCircle2 size={20} className="text-blue-400" />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold">
                      Expense Tracking
                    </h3>

                    <p className="text-gray-500 text-xs mt-1">
                      Monitor every rupee you spend.
                    </p>
                  </div>

                </div>
              </div>
            </Reveal>

          </div>

        </div>

        {/* RECENT EXPENSES */}

        <Reveal>
          <div className="bg-[#0c203b] border border-white/10 rounded-2xl p-5 sm:p-6 mb-8 hover:border-blue-400/20 transition duration-500">

            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">

              <div>
                <h2 className="text-lg font-bold">
                  Recent Expenses
                </h2>

                <p className="text-gray-400 text-xs mt-1">
                  Your latest spending transactions
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-400">
                <Clock size={16} className="text-blue-400" />
                Latest Records
              </div>

            </div>

            {expenses.length === 0 ? (

              <div className="text-center py-12 animate-fade-in-up">

                <Wallet size={35} className="mx-auto text-gray-500 mb-3" />

                <p className="text-gray-300 font-medium">
                  No expense records yet
                </p>

                <p className="text-gray-500 text-xs mt-2">
                  Add your first expense using the form above.
                </p>

              </div>

            ) : (

              <div className="overflow-x-auto">

                <table className="w-full min-w-[650px] text-left">

                  <thead>
                    <tr className="border-b border-white/10 text-gray-500 text-xs">

                      <th className="py-4 font-medium">EXPENSE DETAILS</th>
                      <th className="py-4 font-medium">CATEGORY</th>
                      <th className="py-4 font-medium">DATE</th>
                      <th className="py-4 font-medium">PAYMENT</th>
                      <th className="py-4 font-medium">AMOUNT</th>
                      <th className="py-4 font-medium text-right">ACTION</th>

                    </tr>
                  </thead>

                  <tbody>

                    {expenses.map((item, index) => {
                      const categoryName = getCategoryName(item.category);
                      const Icon = getCategoryIcon(categoryName);

                      return (

                        <tr
                          key={item._id}
                          className="border-b border-white/5 hover:bg-[#172d49]/60 transition duration-300 animate-fade-in-up"
                          style={{
                            animationDelay: `${index * 80}ms`
                          }}
                        >

                          <td className="py-4">

                            <div className="flex items-center gap-3">

                              <div className="w-10 h-10 rounded-xl bg-blue-500/15 flex items-center justify-center hover:scale-110 transition duration-300">
                                <Icon size={19} className="text-blue-400" />
                              </div>

                              <span className="text-sm font-medium">
                                {item.title}
                              </span>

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

                          <td className="py-4 text-sm font-semibold text-blue-400 whitespace-nowrap">
                            -<CountUp
                              value={Number(item.amount)}
                              formatAmount={formatAmount}
                            />
                          </td>

                          <td className="py-4 text-right">

                            <button
                              onClick={() => deleteExpense(item._id)}
                              disabled={deletingId === item._id}
                              title="Delete expense"
                              className="p-2 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 hover:scale-110 active:scale-90 transition duration-300 disabled:opacity-50"
                            >
                              {deletingId === item._id ? (
                                <span className="text-xs">...</span>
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

export default Expense;
