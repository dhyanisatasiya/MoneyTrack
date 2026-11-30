
import React, { useEffect, useMemo, useState } from "react";

import {
  Search,
  Plus,
  Download,
  Filter,
  FolderOpen,
  TrendingUp,
  TrendingDown,
  Layers,
  MoreVertical,
  Edit,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  ShoppingBag,
  Utensils,
  Car,
  House,
  HeartPulse,
  GraduationCap,
  BriefcaseBusiness,
  Wallet,
  Gift,
  Plane,
  Laptop,
  CircleDollarSign,
  PiggyBank,
  Smartphone,
  Coffee,
  ShoppingCart,
  Music,
  Dumbbell,
  Fuel,
  Receipt,
} from "lucide-react";

import {
  getAllCategories,
  addCategory,
  updateCategory,
  deleteCategory,
} from "../services/api";

// =====================================
// ICON OPTIONS
// =====================================

const iconOptions = [
  { name: "Wallet", Icon: Wallet },
  { name: "ShoppingBag", Icon: ShoppingBag },
  { name: "Utensils", Icon: Utensils },
  { name: "Car", Icon: Car },
  { name: "House", Icon: House },
  { name: "HeartPulse", Icon: HeartPulse },
  { name: "GraduationCap", Icon: GraduationCap },
  { name: "BriefcaseBusiness", Icon: BriefcaseBusiness },
  { name: "Gift", Icon: Gift },
  { name: "Plane", Icon: Plane },
  { name: "Laptop", Icon: Laptop },
  { name: "PiggyBank", Icon: PiggyBank },
  { name: "Smartphone", Icon: Smartphone },
  { name: "Coffee", Icon: Coffee },
  { name: "ShoppingCart", Icon: ShoppingCart },
  { name: "Music", Icon: Music },
  { name: "Dumbbell", Icon: Dumbbell },
  { name: "Fuel", Icon: Fuel },
  { name: "CircleDollarSign", Icon: CircleDollarSign },
  { name: "Receipt", Icon: Receipt },
];

// =====================================
// COLOR OPTIONS
// =====================================

const colorOptions = [
  { name: "blue", class: "bg-blue-500", text: "Blue", hex: "#3B82F6" },
  { name: "purple", class: "bg-purple-500", text: "Purple", hex: "#A855F7" },
  { name: "emerald", class: "bg-emerald-500", text: "Green", hex: "#10B981" },
  { name: "cyan", class: "bg-cyan-500", text: "Cyan", hex: "#06B6D4" },
  { name: "pink", class: "bg-pink-500", text: "Pink", hex: "#EC4899" },
  { name: "orange", class: "bg-orange-500", text: "Orange", hex: "#F97316" },
  { name: "yellow", class: "bg-yellow-500", text: "Yellow", hex: "#EAB308" },
  { name: "indigo", class: "bg-indigo-500", text: "Indigo", hex: "#6366F1" },
  { name: "red", class: "bg-red-500", text: "Red", hex: "#EF4444" },
  { name: "violet", class: "bg-violet-500", text: "Violet", hex: "#8B5CF6" },
];

const colorStyles = {
  blue: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  purple: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  emerald: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  cyan: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  pink: "bg-pink-500/10 text-pink-400 border-pink-500/20",
  orange: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  yellow: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  indigo: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  red: "bg-red-500/10 text-red-400 border-red-500/20",
  violet: "bg-violet-500/10 text-violet-400 border-violet-500/20",
};

// =====================================
// HELPER FUNCTIONS
// =====================================

const currency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const getColorName = (color) => {
  if (!color) return "blue";

  const found = colorOptions.find(
    (item) => item.hex.toLowerCase() === String(color).toLowerCase()
  );

  if (found) return found.name;

  if (colorStyles[color]) return color;

  return "blue";
};

const getColorHex = (colorName) =>
  colorOptions.find((item) => item.name === colorName)?.hex || "#3B82F6";

const formatCategory = (category) => ({
  id: category._id,
  name: category.name || "",
  type:
    category.type?.toLowerCase() === "income"
      ? "Income"
      : "Expense",
  description: category.description || "",
  transactions: Number(category.transactions) || 0,
  amount: Number(category.amount) || 0,
  icon: iconOptions.some((item) => item.name === category.icon)
    ? category.icon
    : "Wallet",
  color: getColorName(category.color),
  status: category.isActive ? "Active" : "Inactive",
});

const emptyForm = {
  name: "",
  type: "Expense",
  description: "",
  icon: "ShoppingBag",
  color: "blue",
  status: "Active",
};

// =====================================
// CATEGORIES COMPONENT
// =====================================

const Categories = () => {
  const [categories, setCategories] = useState([]);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [activeMenu, setActiveMenu] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [formData, setFormData] = useState(emptyForm);

  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const pageSize = 8;

  // =====================================
  // LOAD CATEGORIES
  // =====================================

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError("");

      // Admin API: GET /api/categories/admin/all
      const response = await getAllCategories();

      console.log("ADMIN CATEGORIES RESPONSE:", response);

      const list = Array.isArray(response?.categories)
        ? response.categories
        : [];

      setCategories(list.map(formatCategory));
    } catch (err) {
      console.error("Get Categories Error:", err);
      setError(err.message || "Unable to load categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // =====================================
  // FILTER CATEGORIES
  // =====================================

  const filteredCategories = useMemo(() => {
    return categories.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.description.toLowerCase().includes(search.toLowerCase());

      const matchesType =
        typeFilter === "All" || item.type === typeFilter;

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [categories, search, typeFilter, statusFilter]);

  // =====================================
  // SUMMARY
  // =====================================

  const totalIncomeCategories = categories.filter(
    (item) => item.type === "Income"
  ).length;

  const totalExpenseCategories = categories.filter(
    (item) => item.type === "Expense"
  ).length;

  const activeCount = categories.filter(
    (item) => item.status === "Active"
  ).length;

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCategories.length / pageSize)
  );

  const paginatedCategories = filteredCategories.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  // =====================================
  // ADD CATEGORY MODAL
  // =====================================

  const openAddModal = () => {
    setEditingCategory(null);
    setFormData({ ...emptyForm });
    setError("");
    setShowModal(true);
  };

  // =====================================
  // EDIT CATEGORY MODAL
  // =====================================

  const openEditModal = (category) => {
    setEditingCategory(category);

    setFormData({
      name: category.name,
      type: category.type,
      description: category.description,
      icon: category.icon,
      color: category.color,
      status: category.status,
    });

    setActiveMenu(null);
    setError("");
    setShowModal(true);
  };

  // =====================================
  // CLOSE MODAL
  // =====================================

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingCategory(null);
    setFormData({ ...emptyForm });
    setError("");
  };

  // =====================================
  // ADD / UPDATE CATEGORY
  // =====================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    const categoryName = formData.name.trim();

    if (!categoryName) {
      setError("Please enter category name.");
      return;
    }

    const duplicate = categories.some(
      (item) =>
        item.name.toLowerCase() === categoryName.toLowerCase() &&
        item.type === formData.type &&
        item.id !== editingCategory?.id
    );

    if (duplicate) {
      setError("This category already exists for this type.");
      return;
    }

    const categoryData = {
      name: categoryName,
      type: formData.type.toLowerCase(),
      description: formData.description.trim(),
      icon: formData.icon,
      color: getColorHex(formData.color),
      isActive: formData.status === "Active",
    };

    try {
      setSaving(true);
      setError("");

      if (editingCategory) {
        await updateCategory(editingCategory.id, categoryData);
      } else {
        await addCategory(categoryData);
      }

      await fetchCategories();

      setShowModal(false);
      setEditingCategory(null);
      setFormData({ ...emptyForm });
      setPage(1);

      alert(
        editingCategory
          ? "Category updated successfully!"
          : "Category added successfully!"
      );
    } catch (err) {
      console.error("Save Category Error:", err);
      setError(err.message || "Unable to save category.");
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // DELETE CATEGORY
  // =====================================

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await deleteCategory(id);

      setCategories((prev) =>
        prev.filter((item) => item.id !== id)
      );

      setActiveMenu(null);

      alert("Category deleted successfully!");
    } catch (err) {
      console.error("Delete Category Error:", err);

      alert(
        err.message ||
          "Unable to delete category. It may be used in transactions."
      );
    }
  };

  // =====================================
  // ACTIVATE / DEACTIVATE
  // =====================================

  const handleToggleStatus = async (category) => {
    const newStatus =
      category.status === "Active" ? "Inactive" : "Active";

    try {
      setError("");

      await updateCategory(category.id, {
        isActive: newStatus === "Active",
      });

      setCategories((prev) =>
        prev.map((item) =>
          item.id === category.id
            ? { ...item, status: newStatus }
            : item
        )
      );

      setActiveMenu(null);
    } catch (err) {
      console.error("Category Status Error:", err);
      alert(err.message || "Unable to update category status.");
    }
  };

  // =====================================
  // EXPORT CSV
  // =====================================

  const handleExport = () => {
    const headers = [
      "Category",
      "Type",
      "Description",
      "Transactions",
      "Amount",
      "Status",
    ];

    const rows = filteredCategories.map((item) => [
      item.name,
      item.type,
      item.description,
      item.transactions,
      item.amount,
      item.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "moneytrack-categories.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  // =====================================
  // GET ICON
  // =====================================

  const getIcon = (iconName) => {
    const found = iconOptions.find(
      (item) => item.name === iconName
    );

    return found?.Icon || FolderOpen;
  };

  // =====================================
  // JSX RETURN
  // =====================================

  return (
    <div className="min-h-screen bg-[#061326] px-4 py-6 text-white sm:px-6 lg:px-8 lg:py-8">

      {/* HEADER */}

      <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-blue-400">
            <Layers size={16} />
            <span>Financial Management</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Categories
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Organize and manage income and expense categories.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExport}
            disabled={loading || categories.length === 0}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#0c203b] px-4 py-3 text-sm font-semibold text-slate-300 transition hover:border-blue-500/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download size={17} />
            Export CSV
          </button>

          <button
            onClick={openAddModal}
            className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3 text-sm font-semibold shadow-lg shadow-blue-900/30 transition hover:-translate-y-0.5 hover:from-blue-500 hover:to-indigo-500"
          >
            <Plus size={18} />
            Add Category
          </button>
        </div>
      </div>

      {/* ERROR */}

      {error && !showModal && (
        <div className="mb-6 flex flex-col justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 sm:flex-row sm:items-center">
          <p className="text-sm text-red-400">{error}</p>

          <button
            onClick={fetchCategories}
            className="rounded-lg bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-400 hover:bg-red-500/20"
          >
            Retry
          </button>
        </div>
      )}

      {/* SUMMARY CARDS */}

      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            title: "Total Categories",
            value: categories.length,
            subtitle: "All created categories",
            icon: Layers,
            color: "text-blue-400",
            bg: "bg-blue-500/10",
          },
          {
            title: "Income Categories",
            value: totalIncomeCategories,
            subtitle: "Earning categories",
            icon: TrendingUp,
            color: "text-emerald-400",
            bg: "bg-emerald-500/10",
          },
          {
            title: "Expense Categories",
            value: totalExpenseCategories,
            subtitle: "Spending categories",
            icon: TrendingDown,
            color: "text-red-400",
            bg: "bg-red-500/10",
          },
          {
            title: "Active Categories",
            value: activeCount,
            subtitle: "Currently available",
            icon: CheckCircle2,
            color: "text-cyan-400",
            bg: "bg-cyan-500/10",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="group rounded-2xl border border-white/10 bg-[#0c203b] p-5 transition duration-300 hover:-translate-y-1 hover:border-blue-500/30 hover:shadow-xl hover:shadow-blue-950/20"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-400">
                    {item.title}
                  </p>

                  <h2 className="mt-3 text-3xl font-bold">
                    {item.value.toLocaleString("en-IN")}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${item.bg}`}>
                  <Icon className={item.color} size={24} />
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-500">
                {item.subtitle}
              </p>
            </div>
          );
        })}
      </div>

      {/* CATEGORY TYPE OVERVIEW */}

      <div className="mb-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[#0c203b] p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-500/10 p-3">
              <TrendingUp className="text-emerald-400" size={24} />
            </div>

            <div>
              <h3 className="font-bold">Income Categories</h3>
              <p className="mt-1 text-xs text-slate-400">
                Categories used to track earnings
              </p>
            </div>
          </div>

          <div className="mt-5 flex items-end justify-between">
            <h2 className="text-3xl font-bold">
              {totalIncomeCategories}
            </h2>

            <span className="text-sm text-emerald-400">
              Income tracking
            </span>
          </div>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#172d49]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-700"
              style={{
                width: `${
                  categories.length
                    ? (totalIncomeCategories / categories.length) * 100
                    : 0
                }%`,
              }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0c203b] p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-500/10 p-3">
              <TrendingDown className="text-red-400" size={24} />
            </div>

            <div>
              <h3 className="font-bold">Expense Categories</h3>
              <p className="mt-1 text-xs text-slate-400">
                Categories used to track spending
              </p>
            </div>
          </div>

          <div className="mt-5 flex items-end justify-between">
            <h2 className="text-3xl font-bold">
              {totalExpenseCategories}
            </h2>

            <span className="text-sm text-red-400">
              Expense tracking
            </span>
          </div>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#172d49]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-red-500 to-orange-400 transition-all duration-700"
              style={{
                width: `${
                  categories.length
                    ? (totalExpenseCategories / categories.length) * 100
                    : 0
                }%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* CATEGORY TABLE */}

      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#0c203b] shadow-xl shadow-black/10">
        <div className="flex flex-col gap-4 border-b border-white/10 p-5">
          <div>
            <h2 className="text-lg font-bold">All Categories</h2>
            <p className="mt-1 text-sm text-slate-400">
              View and manage all income and expense categories.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <div className="relative sm:col-span-2 xl:col-span-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search categories..."
                className="w-full rounded-xl border border-white/10 bg-[#172d49] py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
              />
            </div>

            <div className="relative">
              <Filter
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full appearance-none rounded-xl border border-white/10 bg-[#172d49] py-3 pl-9 pr-4 text-sm text-slate-300 outline-none focus:border-blue-500"
              >
                <option value="All">All Types</option>
                <option value="Income">Income</option>
                <option value="Expense">Expense</option>
              </select>
            </div>

            <div>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-white/10 bg-[#172d49] px-4 py-3 text-sm text-slate-300 outline-none focus:border-blue-500"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        {/* TABLE */}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left">
            <thead className="bg-[#172d49]">
              <tr className="text-xs uppercase tracking-wider text-slate-400">
                <th className="px-6 py-4 font-semibold">Category</th>
                <th className="px-6 py-4 font-semibold">Type</th>
                <th className="px-6 py-4 font-semibold">Description</th>
                <th className="px-6 py-4 font-semibold">Transactions</th>
                <th className="px-6 py-4 font-semibold">Total Amount</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 text-center font-semibold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">
              {loading && (
                <tr>
                  <td colSpan="7" className="px-6 py-16 text-center">
                    <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
                    <p className="text-sm text-slate-400">
                      Loading categories...
                    </p>
                  </td>
                </tr>
              )}

              {!loading &&
                paginatedCategories.map((item) => {
                  const Icon = getIcon(item.icon);

                  return (
                    <tr
                      key={item.id}
                      className="transition hover:bg-[#172d49]/60"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                              colorStyles[item.color] || colorStyles.blue
                            }`}
                          >
                            <Icon size={21} />
                          </div>

                          <div>
                            <p className="font-semibold text-white">
                              {item.name}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              ID: CAT-{String(item.id).slice(-4).toUpperCase()}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                            item.type === "Income"
                              ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                              : "border-red-500/20 bg-red-500/10 text-red-400"
                          }`}
                        >
                          {item.type === "Income" ? (
                            <TrendingUp size={13} />
                          ) : (
                            <TrendingDown size={13} />
                          )}
                          {item.type}
                        </span>
                      </td>

                      <td className="max-w-[220px] px-6 py-5 text-sm text-slate-400">
                        {item.description || "—"}
                      </td>

                      <td className="px-6 py-5 text-sm font-medium text-slate-300">
                        {item.transactions}
                      </td>

                      <td className="px-6 py-5 text-sm font-semibold text-white">
                        {currency(item.amount)}
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                            item.status === "Active"
                              ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                              : "border-yellow-500/20 bg-yellow-500/10 text-yellow-400"
                          }`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          {item.status}
                        </span>
                      </td>

                      <td className="relative px-6 py-5 text-center">
                        <button
                          onClick={() =>
                            setActiveMenu(
                              activeMenu === item.id ? null : item.id
                            )
                          }
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
                        >
                          <MoreVertical size={19} />
                        </button>

                        {activeMenu === item.id && (
                          <div className="absolute right-12 top-12 z-20 w-44 rounded-xl border border-white/10 bg-[#10243e] p-2 text-left shadow-2xl">
                            <button
                              onClick={() => openEditModal(item)}
                              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-300 hover:bg-white/10 hover:text-white"
                            >
                              <Edit size={16} />
                              Edit Category
                            </button>

                            <button
                              onClick={() => handleToggleStatus(item)}
                              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-yellow-400 hover:bg-white/10"
                            >
                              <CheckCircle2 size={16} />
                              {item.status === "Active"
                                ? "Deactivate"
                                : "Activate"}
                            </button>

                            <button
                              onClick={() => handleDelete(item.id)}
                              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-400 hover:bg-white/10"
                            >
                              <Trash2 size={16} />
                              Delete Category
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}

              {!loading && paginatedCategories.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-6 py-16 text-center">
                    <FolderOpen
                      size={36}
                      className="mx-auto mb-3 text-slate-600"
                    />
                    <p className="font-semibold text-slate-300">
                      No categories found
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}

        <div className="flex flex-col gap-4 border-t border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-400">
            Showing{" "}
            <span className="font-semibold text-white">
              {filteredCategories.length === 0
                ? 0
                : (page - 1) * pageSize + 1}
            </span>
            {" "}to{" "}
            <span className="font-semibold text-white">
              {Math.min(page * pageSize, filteredCategories.length)}
            </span>
            {" "}of{" "}
            <span className="font-semibold text-white">
              {filteredCategories.length}
            </span>
            {" "}categories
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-white/10 bg-[#172d49] p-2 text-slate-300 transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="px-3 text-sm text-slate-300">
              Page {page} of {totalPages}
            </span>

            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg border border-white/10 bg-[#172d49] p-2 text-slate-300 transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* ADD / EDIT MODAL */}

      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
          onClick={closeModal}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="my-auto w-full max-w-lg rounded-2xl border border-white/10 bg-[#0c203b] p-6 shadow-2xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">
                  {editingCategory ? "Edit Category" : "Add New Category"}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  {editingCategory
                    ? "Update category information"
                    : "Create a new income or expense category"}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Category Name
                </label>
                <input
                  required
                  maxLength={40}
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      name: e.target.value,
                    })
                  }
                  placeholder="Enter category name"
                  className="w-full rounded-xl border border-white/10 bg-[#172d49] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Category Type
                </label>
                <select
                  value={formData.type}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      type: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#172d49] px-4 py-3 text-sm text-slate-300 outline-none focus:border-blue-500"
                >
                  <option value="Income">Income</option>
                  <option value="Expense">Expense</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Description
                </label>
                <textarea
                  rows={3}
                  maxLength={120}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      description: e.target.value,
                    })
                  }
                  placeholder="Describe this category..."
                  className="w-full resize-none rounded-xl border border-white/10 bg-[#172d49] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-3 block text-sm font-medium text-slate-300">
                  Choose Icon
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {iconOptions.map(({ name, Icon }) => (
                    <button
                      type="button"
                      key={name}
                      title={name}
                      onClick={() =>
                        setFormData({
                          ...formData,
                          icon: name,
                        })
                      }
                      className={`flex h-11 items-center justify-center rounded-lg border transition ${
                        formData.icon === name
                          ? "border-blue-500 bg-blue-500/20 text-blue-400"
                          : "border-white/10 bg-[#172d49] text-slate-400 hover:border-white/30 hover:text-white"
                      }`}
                    >
                      <Icon size={19} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-3 block text-sm font-medium text-slate-300">
                  Choose Color
                </label>
                <div className="flex flex-wrap gap-3">
                  {colorOptions.map((color) => (
                    <button
                      type="button"
                      key={color.name}
                      title={color.text}
                      onClick={() =>
                        setFormData({
                          ...formData,
                          color: color.name,
                        })
                      }
                      className={`flex h-9 w-9 items-center justify-center rounded-full ${color.class} transition ${
                        formData.color === color.name
                          ? "ring-2 ring-white ring-offset-2 ring-offset-[#0c203b]"
                          : "opacity-60 hover:opacity-100"
                      }`}
                    >
                      {formData.color === color.name && (
                        <CheckCircle2 size={17} className="text-white" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      status: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#172d49] px-4 py-3 text-sm text-slate-300 outline-none focus:border-blue-500"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="flex-1 rounded-xl border border-white/10 bg-[#172d49] py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/10"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex-1 rounded-xl bg-blue-600 py-3 text-sm font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingCategory
                    ? "Save Changes"
                    : "Add Category"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="mt-6 text-center text-xs text-slate-500">
        MoneyTrack Admin • Category Management
      </div>
    </div>
  );
};

export default Categories;
