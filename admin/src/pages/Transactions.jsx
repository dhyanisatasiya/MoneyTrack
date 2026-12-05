
import React, { useEffect, useMemo, useState } from "react";
import { formatDateByPreference } from "../utils/preferences";
import { usePreferences } from "../context/PreferencesContext";

import {
  Search,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  TrendingUp,
  TrendingDown,
  Receipt,
  Download,
  Filter,
  Eye,
  MoreVertical,
  X,
  CalendarDays,
  User,
  Tag,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react";

import { getAllTransactions } from "../services/api";

// =====================================
// CURRENCY FORMAT
// =====================================

const currency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

// =====================================
// DATE FORMAT
// =====================================

const formatDate = (date) => {
  if (!date) return "-";
  const result = formatDateByPreference(date);
  return result === "N/A" ? "-" : result;
};

// =====================================
// PAYMENT METHOD LABELS
// =====================================

const paymentLabels = {
  cash: "Cash",
  bank: "Bank Transfer",
  upi: "UPI",
  credit_card: "Credit Card",
  debit_card: "Debit Card",
  other: "Other",
};

// =====================================
// SORT NEWEST TRANSACTIONS FIRST
// =====================================

const sortNewestFirst = (transactions) => {
  return [...transactions].sort((a, b) => {
    const dateA = new Date(
      a.createdAt || a.date || 0
    ).getTime();

    const dateB = new Date(
      b.createdAt || b.date || 0
    ).getTime();

    return dateB - dateA;
  });
};

// =====================================
// TRANSACTIONS COMPONENT
// =====================================

const Transactions = () => {
  usePreferences();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("All");

  const [selectedTransaction, setSelectedTransaction] =
    useState(null);

  const [activeMenu, setActiveMenu] = useState(null);
  const [page, setPage] = useState(1);

  const pageSize = 7;

  // =====================================
  // FETCH ALL TRANSACTIONS
  // =====================================

  const fetchTransactions = async (initialLoad = false) => {
    try {
      if (initialLoad) {
        setLoading(true);
      }

      setError("");

      // GET /api/transactions/admin/all
      const response = await getAllTransactions();

      console.log("ADMIN TRANSACTIONS RESPONSE:", response);

      const databaseTransactions = Array.isArray(response)
        ? response
        : response?.transactions ||
          response?.data?.transactions ||
          response?.data ||
          [];

      if (!Array.isArray(databaseTransactions)) {
        throw new Error(
          "Invalid transactions response from server."
        );
      }

      // Sort latest transactions first
      const sortedTransactions = sortNewestFirst(
        databaseTransactions
      );

      // Format transactions
      const formattedTransactions = sortedTransactions.map(
        (item) => ({
          id: item._id,

          displayId: `MT-${String(item._id || "")
            .slice(-6)
            .toUpperCase()}`,

          user:
            item.userId?.name ||
            item.user?.name ||
            "Unknown User",

          email:
            item.userId?.email ||
            item.user?.email ||
            "No Email",

          category:
            item.category?.name ||
            item.categoryId?.name ||
            "Uncategorized",

          description:
            item.description ||
            item.title ||
            "-",

          type:
            String(item.type || "").toLowerCase() === "income"
              ? "Income"
              : "Expense",

          amount: Number(item.amount || 0),

          date: item.date || item.createdAt,

          createdAt: item.createdAt,

          payment:
            paymentLabels[item.paymentMethod] ||
            item.paymentMethod ||
            "Other",

          status: item.status
            ? item.status.charAt(0).toUpperCase() +
              item.status.slice(1).toLowerCase()
            : "Completed",
        })
      );

      // Update transactions
      setTransactions(formattedTransactions);

      // Keep page valid
      setPage((currentPage) =>
        Math.min(
          currentPage,
          Math.max(
            1,
            Math.ceil(formattedTransactions.length / pageSize)
          )
        )
      );
    } catch (err) {
      console.error("Fetch Transactions Error:", err);

      setError(
        err.message || "Unable to load transactions."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // AUTO REFRESH EVERY 30 SECONDS
  // =====================================

  useEffect(() => {
    fetchTransactions(true);

    const interval = setInterval(() => {
      fetchTransactions(false);
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // =====================================
  // SEARCH AND FILTER
  // =====================================

  const filteredTransactions = useMemo(() => {
    return transactions.filter((item) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        item.displayId.toLowerCase().includes(searchValue) ||
        item.user.toLowerCase().includes(searchValue) ||
        item.email.toLowerCase().includes(searchValue) ||
        item.category.toLowerCase().includes(searchValue) ||
        item.description.toLowerCase().includes(searchValue);

      const matchesType =
        typeFilter === "All" || item.type === typeFilter;

      const matchesStatus =
        statusFilter === "All" ||
        item.status === statusFilter;

      const today = new Date();
      const transactionDate = new Date(item.date);

      const todayStart = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
      );

      const transactionStart = new Date(
        transactionDate.getFullYear(),
        transactionDate.getMonth(),
        transactionDate.getDate()
      );

      const diffDays = Math.floor(
        (todayStart - transactionStart) /
          (1000 * 60 * 60 * 24)
      );

      const matchesDate =
        dateFilter === "All" ||
        (dateFilter === "7 Days" &&
          diffDays >= 0 &&
          diffDays <= 7) ||
        (dateFilter === "30 Days" &&
          diffDays >= 0 &&
          diffDays <= 30);

      return (
        matchesSearch &&
        matchesType &&
        matchesStatus &&
        matchesDate
      );
    });
  }, [
    transactions,
    search,
    typeFilter,
    statusFilter,
    dateFilter,
  ]);

  // =====================================
  // SUMMARY CALCULATIONS
  // =====================================

  const totalIncome = transactions
    .filter((item) => item.type === "Income")
    .reduce((sum, item) => sum + item.amount, 0);

  const totalExpense = transactions
    .filter((item) => item.type === "Expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const completedCount = transactions.filter(
    (item) => item.status === "Completed"
  ).length;

  const pendingCount = transactions.filter(
    (item) => item.status === "Pending"
  ).length;

  const failedCount = transactions.filter(
    (item) => item.status === "Failed"
  ).length;

  // =====================================
  // PAGINATION
  // =====================================

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTransactions.length / pageSize)
  );

  const paginatedTransactions = filteredTransactions.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  // =====================================
  // EXPORT CSV
  // =====================================

  const handleExport = () => {
    const headers = [
      "Transaction ID",
      "User",
      "Email",
      "Category",
      "Description",
      "Type",
      "Amount",
      "Date",
      "Payment Method",
      "Status",
    ];

    const rows = filteredTransactions.map((item) => [
      item.displayId,
      item.user,
      item.email,
      item.category,
      item.description,
      item.type,
      item.amount,
      formatDate(item.date),
      item.payment,
      item.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value).replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "moneytrack-transactions.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // =====================================
  // STATUS BADGE
  // =====================================

  const StatusBadge = ({ status }) => {
    const styles = {
      Completed:
        "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",

      Pending:
        "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",

      Failed:
        "bg-red-500/10 text-red-400 border-red-500/20",
    };

    const Icon =
      status === "Completed"
        ? CheckCircle2
        : status === "Pending"
        ? Clock
        : XCircle;

    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${
          styles[status] || styles.Completed
        }`}
      >
        <Icon size={13} />
        {status}
      </span>
    );
  };

  // =====================================
  // UI
  // =====================================

  return (
    <div className="min-h-screen bg-[#061326] px-4 py-6 text-white sm:px-6 lg:px-8 lg:py-8">

      {/* HEADER */}

      <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-blue-400">
            <Receipt size={16} />
            <span>Financial Management</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Transactions
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Monitor and manage all user income and expense transactions.
          </p>
        </div>

        <button
          onClick={() => fetchTransactions(false)}
          disabled={loading}
          className="flex items-center justify-center gap-2 self-start rounded-xl border border-white/10 bg-[#0c203b] px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-blue-500/40 hover:text-white disabled:opacity-40 md:self-center"
        >
          <Download size={17} />
          Export CSV
        </button>

        <button
          onClick={() => fetchTransactions(false)}
          disabled={loading}
          className="hidden"
        >
          Refresh
        </button>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          <span>{error}</span>

          <button
            onClick={() => fetchTransactions(true)}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* SUMMARY CARDS */}

      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            title: "Total Transactions",
            value: transactions.length.toLocaleString("en-IN"),
            subtitle: "All recorded transactions",
            icon: Receipt,
            color: "text-blue-400",
            bg: "bg-blue-500/10",
          },
          {
            title: "Total Income",
            value: currency(totalIncome),
            subtitle: "Recorded income",
            icon: TrendingUp,
            color: "text-emerald-400",
            bg: "bg-emerald-500/10",
          },
          {
            title: "Total Expenses",
            value: currency(totalExpense),
            subtitle: "Recorded expenses",
            icon: TrendingDown,
            color: "text-red-400",
            bg: "bg-red-500/10",
          },
          {
            title: "Pending Transactions",
            value: pendingCount.toLocaleString("en-IN"),
            subtitle: "Pending records",
            icon: Clock,
            color: "text-yellow-400",
            bg: "bg-yellow-500/10",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="group rounded-2xl border border-white/10 bg-[#0c203b] p-5 transition duration-300 hover:-translate-y-1 hover:border-blue-500/30 hover:shadow-xl hover:shadow-blue-950/20"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-400">
                    {item.title}
                  </p>

                  <h2 className="mt-3 break-words text-2xl font-bold">
                    {item.value}
                  </h2>
                </div>

                <div className={`shrink-0 rounded-xl p-3 ${item.bg}`}>
                  <Icon className={item.color} size={23} />
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-500">
                {item.subtitle}
              </p>
            </div>
          );
        })}
      </div>

      {/* TRANSACTION INSIGHTS */}

      <div className="mb-8 grid grid-cols-1 gap-5 lg:grid-cols-2">

        {/* INCOME AND EXPENSE */}

        <div className="rounded-2xl border border-white/10 bg-[#0c203b] p-5">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="font-bold">
                Income & Expense Overview
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                Recorded transaction amounts
              </p>
            </div>

            <div className="rounded-xl bg-blue-500/10 p-3">
              <Wallet className="text-blue-400" size={21} />
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="text-slate-400">
                  Total Income
                </span>

                <span className="font-semibold text-emerald-400">
                  {currency(totalIncome)}
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-[#172d49]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-700"
                  style={{
                    width: `${
                      totalIncome + totalExpense === 0
                        ? 0
                        : (totalIncome /
                            (totalIncome + totalExpense)) *
                          100
                    }%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="text-slate-400">
                  Total Expenses
                </span>

                <span className="font-semibold text-red-400">
                  {currency(totalExpense)}
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-[#172d49]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-red-500 to-orange-400 transition-all duration-700"
                  style={{
                    width: `${
                      totalIncome + totalExpense === 0
                        ? 0
                        : (totalExpense /
                            (totalIncome + totalExpense)) *
                          100
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-5 border-t border-white/10 pt-5 text-xs text-slate-400">
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              Income
            </span>

            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
              Expenses
            </span>
          </div>
        </div>

        {/* TRANSACTION STATUS */}

        <div className="rounded-2xl border border-white/10 bg-[#0c203b] p-5">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="font-bold">
                Transaction Status
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                Current transaction records
              </p>
            </div>

            <div className="rounded-xl bg-indigo-500/10 p-3">
              <CreditCard className="text-indigo-400" size={21} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-emerald-500/10 bg-emerald-500/5 p-4 text-center">
              <CheckCircle2 className="mx-auto mb-2 text-emerald-400" size={22} />
              <h4 className="text-2xl font-bold">{completedCount}</h4>
              <p className="mt-1 text-xs text-slate-400">Recorded</p>
            </div>

            <div className="rounded-xl border border-yellow-500/10 bg-yellow-500/5 p-4 text-center">
              <Clock className="mx-auto mb-2 text-yellow-400" size={22} />
              <h4 className="text-2xl font-bold">{pendingCount}</h4>
              <p className="mt-1 text-xs text-slate-400">Pending</p>
            </div>

            <div className="rounded-xl border border-red-500/10 bg-red-500/5 p-4 text-center">
              <XCircle className="mx-auto mb-2 text-red-400" size={22} />
              <h4 className="text-2xl font-bold">{failedCount}</h4>
              <p className="mt-1 text-xs text-slate-400">Failed</p>
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-[#172d49] p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-slate-400">
                  Net Balance
                </p>

                <h3 className="mt-1 text-2xl font-bold text-blue-400">
                  {currency(totalIncome - totalExpense)}
                </h3>
              </div>

              <div className="rounded-xl bg-blue-500/10 p-3">
                <Wallet className="text-blue-400" size={22} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TRANSACTION TABLE */}

      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#0c203b] shadow-xl shadow-black/10">

        {/* FILTER HEADER */}

        <div className="flex flex-col gap-4 border-b border-white/10 p-5">
          <div>
            <h2 className="text-lg font-bold">
              All Transactions
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              View, search and filter every transaction
            </p>

            <p className="mt-2 text-xs text-blue-400">
              Showing newest transactions first
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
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
                placeholder="Search ID, user, category..."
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
                className="w-full appearance-none rounded-xl border border-white/10 bg-[#172d49] py-3 pl-9 pr-3 text-sm text-slate-300 outline-none focus:border-blue-500"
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
                <option value="Completed">Recorded</option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
              </select>
            </div>

            <div>
              <select
                value={dateFilter}
                onChange={(e) => {
                  setDateFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-white/10 bg-[#172d49] px-4 py-3 text-sm text-slate-300 outline-none focus:border-blue-500"
              >
                <option value="All">All Dates</option>
                <option value="7 Days">Last 7 Days</option>
                <option value="30 Days">Last 30 Days</option>
              </select>
            </div>
          </div>
        </div>

        {/* TABLE */}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left">
            <thead className="bg-[#172d49]">
              <tr className="text-xs uppercase tracking-wider text-slate-400">
                <th className="px-6 py-4 font-semibold">Transaction</th>
                <th className="px-6 py-4 font-semibold">User</th>
                <th className="px-6 py-4 font-semibold">Category</th>
                <th className="px-6 py-4 font-semibold">Type</th>
                <th className="px-6 py-4 font-semibold">Amount</th>
                <th className="px-6 py-4 font-semibold">Date</th>
                <th className="px-6 py-4 font-semibold">Payment</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 text-center font-semibold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td
                    colSpan="9"
                    className="px-6 py-16 text-center text-slate-400"
                  >
                    Loading transactions from database...
                  </td>
                </tr>
              ) : (
                <>
                  {paginatedTransactions.map((item) => (
                    <tr
                      key={item.id}
                      className="transition hover:bg-[#172d49]/60"
                    >
                      <td className="px-6 py-5">
                        <p className="font-semibold text-white">
                          {item.displayId}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {item.description}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <p className="text-sm font-medium text-white">
                          {item.user}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {item.email}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <span className="rounded-lg bg-[#172d49] px-3 py-2 text-xs font-medium text-slate-300">
                          {item.category}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
                            item.type === "Income"
                              ? "text-emerald-400"
                              : "text-red-400"
                          }`}
                        >
                          {item.type === "Income" ? (
                            <ArrowDownRight size={16} />
                          ) : (
                            <ArrowUpRight size={16} />
                          )}

                          {item.type}
                        </span>
                      </td>

                      <td
                        className={`px-6 py-5 text-sm font-bold ${
                          item.type === "Income"
                            ? "text-emerald-400"
                            : "text-red-400"
                        }`}
                      >
                        {item.type === "Income" ? "+" : "-"}
                        {currency(item.amount)}
                      </td>

                      <td className="px-6 py-5 text-sm text-slate-300">
                        {formatDate(item.date)}
                      </td>

                      <td className="px-6 py-5 text-sm text-slate-300">
                        {item.payment}
                      </td>

                      <td className="px-6 py-5">
                        <StatusBadge status={item.status} />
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
                          <div className="absolute right-12 top-12 z-20 w-48 rounded-xl border border-white/10 bg-[#10243e] p-2 text-left shadow-2xl">
                            <button
                              onClick={() => {
                                setSelectedTransaction(item);
                                setActiveMenu(null);
                              }}
                              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-300 hover:bg-white/10 hover:text-white"
                            >
                              <Eye size={16} />
                              View Details
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}

                  {paginatedTransactions.length === 0 && (
                    <tr>
                      <td colSpan="9" className="px-6 py-16 text-center">
                        <Receipt
                          size={36}
                          className="mx-auto mb-3 text-slate-600"
                        />

                        <p className="font-semibold text-slate-300">
                          No transactions found
                        </p>

                        <p className="mt-1 text-sm text-slate-500">
                          Try changing your search or filters.
                        </p>
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}

        <div className="flex flex-col gap-4 border-t border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-400">
            Showing{" "}
            <span className="font-semibold text-white">
              {filteredTransactions.length === 0
                ? 0
                : (page - 1) * pageSize + 1}
            </span>

            {" "}to{" "}

            <span className="font-semibold text-white">
              {Math.min(
                page * pageSize,
                filteredTransactions.length
              )}
            </span>

            {" "}of{" "}

            <span className="font-semibold text-white">
              {filteredTransactions.length}
            </span>

            {" "}transactions
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled={page === 1 || loading}
              onClick={() =>
                setPage((p) => Math.max(1, p - 1))
              }
              className="rounded-lg border border-white/10 bg-[#172d49] p-2 text-slate-300 transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="px-3 text-sm text-slate-300">
              Page {page} of {totalPages}
            </span>

            <button
              disabled={page >= totalPages || loading}
              onClick={() =>
                setPage((p) => Math.min(totalPages, p + 1))
              }
              className="rounded-lg border border-white/10 bg-[#172d49] p-2 text-slate-300 transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* TRANSACTION DETAILS MODAL */}

      {selectedTransaction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setSelectedTransaction(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0c203b] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">
                  Transaction Details
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  Complete transaction information
                </p>
              </div>

              <button
                onClick={() => setSelectedTransaction(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mb-6 rounded-xl bg-[#172d49] p-5 text-center">
              <p className="text-sm text-slate-400">
                Transaction Amount
              </p>

              <h3
                className={`mt-2 text-3xl font-bold ${
                  selectedTransaction.type === "Income"
                    ? "text-emerald-400"
                    : "text-red-400"
                }`}
              >
                {selectedTransaction.type === "Income" ? "+" : "-"}
                {currency(selectedTransaction.amount)}
              </h3>

              <div className="mt-3">
                <StatusBadge status={selectedTransaction.status} />
              </div>
            </div>

            <div className="space-y-4">
              {[
                {
                  label: "Transaction ID",
                  value: selectedTransaction.displayId,
                  icon: Receipt,
                },
                {
                  label: "User",
                  value: selectedTransaction.user,
                  icon: User,
                },
                {
                  label: "Email",
                  value: selectedTransaction.email,
                  icon: User,
                },
                {
                  label: "Category",
                  value: selectedTransaction.category,
                  icon: Tag,
                },
                {
                  label: "Description",
                  value: selectedTransaction.description,
                  icon: Receipt,
                },
                {
                  label: "Transaction Date",
                  value: formatDate(selectedTransaction.date),
                  icon: CalendarDays,
                },
                {
                  label: "Payment Method",
                  value: selectedTransaction.payment,
                  icon: CreditCard,
                },
              ].map((detail) => {
                const Icon = detail.icon;

                return (
                  <div
                    key={detail.label}
                    className="flex items-center justify-between gap-4 border-b border-white/10 pb-3"
                  >
                    <span className="flex shrink-0 items-center gap-2 text-sm text-slate-400">
                      <Icon size={15} />
                      {detail.label}
                    </span>

                    <span className="break-all text-right text-sm font-medium text-white">
                      {detail.value}
                    </span>
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => setSelectedTransaction(null)}
              className="mt-6 w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold transition hover:bg-blue-500"
            >
              Close Details
            </button>
          </div>
        </div>
      )}

      <div className="mt-6 text-center text-xs text-slate-500">
        MoneyTrack Admin • Transaction Management
      </div>
    </div>
  );
};

export default Transactions;
