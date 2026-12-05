
import React, { useEffect, useMemo, useState } from "react";
import { formatDateByPreference } from "../utils/preferences";
import { usePreferences } from "../context/PreferencesContext";

import {
  Search,
  Users,
  UserCheck,
  UserX,
  Wallet,
  MoreVertical,
  Eye,
  Trash2,
  Filter,
  Download,
  Plus,
  ChevronLeft,
  ChevronRight,
  Phone,
  CalendarDays,
  X,
  ShieldCheck,
  CircleCheck,
  Clock,
} from "lucide-react";

import {
  getAllUsers,
  createUser,
  updateUserStatus,
  deleteUser,
} from "../services/api";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "—";
  const result = formatDateByPreference(date);
  return result === "N/A" ? "—" : result;
};

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const colors = [
  "bg-blue-500/20 text-blue-400",
  "bg-pink-500/20 text-pink-400",
  "bg-purple-500/20 text-purple-400",
  "bg-emerald-500/20 text-emerald-400",
  "bg-orange-500/20 text-orange-400",
  "bg-cyan-500/20 text-cyan-400",
  "bg-indigo-500/20 text-indigo-400",
  "bg-rose-500/20 text-rose-400",
];

const normalizeUser = (user, index = 0) => ({
  id: user._id || user.id,
  name: user.name || "Unknown User",
  email: user.email || "",
  phone: user.phone || "",
  joined: user.joined || user.createdAt || null,
  transactions: Number(user.transactions || 0),
  balance: Number(user.balance || 0),
  status:
    user.status === "blocked" || user.status === "Blocked"
      ? "Blocked"
      : "Active",
  initials: getInitials(user.name),
  color: colors[index % colors.length],
});

const ManageUsers = () => {
  usePreferences();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedUser, setSelectedUser] = useState(null);
  const [activeMenu, setActiveMenu] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const pageSize = 6;

  // =====================================
  // FETCH USERS FROM DATABASE
  // =====================================
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllUsers();
      const userList = response.users || [];

      setUsers(userList.map((user, index) =>
        normalizeUser(user, index)
      ));
    } catch (err) {
      console.error("Fetch Users Error:", err);
      setError(err.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // =====================================
  // SEARCH AND FILTER
  // =====================================
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        user.name.toLowerCase().includes(searchText) ||
        user.email.toLowerCase().includes(searchText) ||
        user.phone.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "All" || user.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [users, search, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / pageSize)
  );

  const paginatedUsers = filteredUsers.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  const activeUsers = users.filter(
    (user) => user.status === "Active"
  ).length;

  const blockedUsers = users.filter(
    (user) => user.status === "Blocked"
  ).length;

  // Your database currently has no separate inactive status.
  const inactiveUsers = 0;

  // =====================================
  // ADD USER
  // =====================================
  const handleAddUser = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const response = await createUser({
        name: newUser.name.trim(),
        email: newUser.email.trim(),
        phone: newUser.phone.trim(),
        password: newUser.password,
      });

      const createdUser = response.user;

      if (createdUser) {
        setUsers((prev) => [
          normalizeUser(createdUser, prev.length),
          ...prev,
        ]);
      } else {
        await fetchUsers();
      }

      setNewUser({
        name: "",
        email: "",
        phone: "",
        password: "",
      });

      setShowAddModal(false);
      setPage(1);

      window.alert(response.message || "User added successfully.");
    } catch (err) {
      console.error("Add User Error:", err);
      window.alert(err.message || "Failed to add user.");
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // ACTIVATE / BLOCK USER
  // =====================================
  const handleStatusChange = async (id, status) => {
    try {
      setError("");

      const backendStatus =
        status === "Active" ? "active" : "blocked";

      const response = await updateUserStatus(id, backendStatus);

      setUsers((prev) =>
        prev.map((user) =>
          user.id === id
            ? {
                ...user,
                status,
              }
            : user
        )
      );

      setSelectedUser((prev) =>
        prev?.id === id
          ? { ...prev, status }
          : prev
      );

      setActiveMenu(null);

      window.alert(
        response.message || `User ${status.toLowerCase()} successfully.`
      );
    } catch (err) {
      console.error("Update Status Error:", err);
      window.alert(err.message || "Failed to update user status.");
    }
  };

  // =====================================
  // DELETE USER
  // =====================================
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this user? Their transactions will also be deleted."
    );

    if (!confirmed) return;

    try {
      const response = await deleteUser(id);

      setUsers((prev) =>
        prev.filter((user) => user.id !== id)
      );

      setActiveMenu(null);
      setSelectedUser(null);

      window.alert(response.message || "User deleted successfully.");
    } catch (err) {
      console.error("Delete User Error:", err);
      window.alert(err.message || "Failed to delete user.");
    }
  };

  // =====================================
  // EXPORT CSV
  // =====================================
  const handleExport = () => {
    const headers = [
      "Name",
      "Email",
      "Phone",
      "Joined",
      "Transactions",
      "Balance",
      "Status",
    ];

    const rows = filteredUsers.map((user) => [
      user.name,
      user.email,
      user.phone,
      formatDate(user.joined),
      user.transactions,
      user.balance,
      user.status,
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
    link.download = "moneytrack-users.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  // =====================================
  // STATUS BADGE
  // =====================================
  const StatusBadge = ({ status }) => {
    const styles = {
      Active:
        "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
      Inactive:
        "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
      Blocked:
        "bg-red-500/10 text-red-400 border-red-500/20",
    };

    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${styles[status]}`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-current" />
        {status}
      </span>
    );
  };

  // =====================================
  // PAGE UI
  // =====================================
  return (
    <div className="min-h-screen bg-[#061326] px-4 py-6 text-white sm:px-6 lg:px-8 lg:py-8">

      {/* PAGE HEADER */}
      <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-blue-400">
            <Users size={16} />
            <span>Admin Management</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Manage Users
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Manage, monitor and control all registered MoneyTrack users.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExport}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#0c203b] px-4 py-3 text-sm font-semibold text-slate-300 transition hover:border-blue-500/40 hover:text-white disabled:opacity-50"
          >
            <Download size={17} />
            Export CSV
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3 text-sm font-semibold shadow-lg shadow-blue-900/30 transition hover:-translate-y-0.5 hover:from-blue-500 hover:to-indigo-500"
          >
            <Plus size={18} />
            Add New User
          </button>
        </div>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="mb-5 flex items-center justify-between rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
          <span>{error}</span>
          <button
            onClick={fetchUsers}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* STAT CARDS */}
      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            title: "Total Users",
            value: users.length,
            icon: Users,
            color: "text-blue-400",
            bg: "bg-blue-500/10",
            subtitle: "Registered accounts",
          },
          {
            title: "Active Users",
            value: activeUsers,
            icon: UserCheck,
            color: "text-emerald-400",
            bg: "bg-emerald-500/10",
            subtitle: "Active accounts",
          },
          {
            title: "Inactive Users",
            value: inactiveUsers,
            icon: Clock,
            color: "text-yellow-400",
            bg: "bg-yellow-500/10",
            subtitle: "Not tracked in database",
          },
          {
            title: "Blocked Users",
            value: blockedUsers,
            icon: UserX,
            color: "text-red-400",
            bg: "bg-red-500/10",
            subtitle: "Restricted accounts",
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

      {/* USER TABLE */}
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#0c203b] shadow-xl shadow-black/10">

        {/* TABLE HEADER */}
        <div className="flex flex-col gap-4 border-b border-white/10 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold">All Users</h2>
            <p className="mt-1 text-sm text-slate-400">
              View and manage registered accounts
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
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
                placeholder="Search users..."
                className="w-full rounded-xl border border-white/10 bg-[#172d49] py-3 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 sm:w-64"
              />
            </div>

            <div className="relative">
              <Filter
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full appearance-none rounded-xl border border-white/10 bg-[#172d49] py-3 pl-9 pr-8 text-sm text-slate-300 outline-none focus:border-blue-500 sm:w-40"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Blocked">Blocked</option>
              </select>
            </div>
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead className="bg-[#172d49]">
              <tr className="text-xs uppercase tracking-wider text-slate-400">
                <th className="px-6 py-4 font-semibold">User</th>
                <th className="px-6 py-4 font-semibold">Phone</th>
                <th className="px-6 py-4 font-semibold">Joined Date</th>
                <th className="px-6 py-4 font-semibold">Transactions</th>
                <th className="px-6 py-4 font-semibold">Balance</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 text-center font-semibold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-16 text-center text-slate-400">
                    Loading users from database...
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="transition hover:bg-[#172d49]/60"
                  >
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold ${user.color}`}
                        >
                          {user.initials}
                        </div>

                        <div>
                          <p className="font-semibold text-white">
                            {user.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-5 text-sm text-slate-300">
                      {user.phone || "—"}
                    </td>

                    <td className="px-6 py-5 text-sm text-slate-300">
                      {formatDate(user.joined)}
                    </td>

                    <td className="px-6 py-5 text-sm font-medium text-slate-300">
                      {user.transactions}
                    </td>

                    <td className="px-6 py-5 text-sm font-semibold text-white">
                      {formatCurrency(user.balance)}
                    </td>

                    <td className="px-6 py-5">
                      <StatusBadge status={user.status} />
                    </td>

                    <td className="relative px-6 py-5 text-center">
                      <button
                        onClick={() =>
                          setActiveMenu(
                            activeMenu === user.id ? null : user.id
                          )
                        }
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
                      >
                        <MoreVertical size={19} />
                      </button>

                      {activeMenu === user.id && (
                        <div className="absolute right-12 top-12 z-20 w-44 rounded-xl border border-white/10 bg-[#10243e] p-2 text-left shadow-2xl">
                          <button
                            onClick={() => {
                              setSelectedUser(user);
                              setActiveMenu(null);
                            }}
                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-300 hover:bg-white/10 hover:text-white"
                          >
                            <Eye size={16} /> View Details
                          </button>

                          {user.status !== "Active" && (
                            <button
                              onClick={() =>
                                handleStatusChange(user.id, "Active")
                              }
                              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-emerald-400 hover:bg-white/10"
                            >
                              <UserCheck size={16} /> Activate
                            </button>
                          )}

                          {user.status !== "Blocked" && (
                            <button
                              onClick={() =>
                                handleStatusChange(user.id, "Blocked")
                              }
                              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-yellow-400 hover:bg-white/10"
                            >
                              <ShieldCheck size={16} /> Block User
                            </button>
                          )}

                          <button
                            onClick={() => handleDelete(user.id)}
                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-400 hover:bg-white/10"
                          >
                            <Trash2 size={16} /> Delete User
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}

              {!loading && paginatedUsers.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-6 py-16 text-center">
                    <Users
                      size={35}
                      className="mx-auto mb-3 text-slate-600"
                    />
                    <p className="font-semibold text-slate-300">
                      No users found
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Try changing your search or filter.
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
              {filteredUsers.length === 0
                ? 0
                : (page - 1) * pageSize + 1}
            </span>
            {" "}to{" "}
            <span className="font-semibold text-white">
              {Math.min(page * pageSize, filteredUsers.length)}
            </span>
            {" "}of{" "}
            <span className="font-semibold text-white">
              {filteredUsers.length}
            </span>
            {" "}users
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

      {/* USER DETAILS MODAL */}
      {selectedUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setSelectedUser(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0c203b] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">User Details</h2>

              <button
                onClick={() => setSelectedUser(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mb-6 flex items-center gap-4 rounded-xl bg-[#172d49] p-4">
              <div
                className={`flex h-14 w-14 items-center justify-center rounded-full text-lg font-bold ${selectedUser.color}`}
              >
                {selectedUser.initials}
              </div>

              <div>
                <h3 className="text-lg font-bold">
                  {selectedUser.name}
                </h3>
                <p className="text-sm text-slate-400">
                  {selectedUser.email}
                </p>
                <div className="mt-2">
                  <StatusBadge status={selectedUser.status} />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="flex items-center gap-2 text-sm text-slate-400">
                  <Phone size={16} /> Phone
                </span>
                <span className="text-sm font-medium">
                  {selectedUser.phone || "—"}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="flex items-center gap-2 text-sm text-slate-400">
                  <CalendarDays size={16} /> Joined
                </span>
                <span className="text-sm font-medium">
                  {formatDate(selectedUser.joined)}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="flex items-center gap-2 text-sm text-slate-400">
                  <Wallet size={16} /> Balance
                </span>
                <span className="text-sm font-semibold text-emerald-400">
                  {formatCurrency(selectedUser.balance)}
                </span>
              </div>

              <div className="flex items-center justify-between pb-2">
                <span className="flex items-center gap-2 text-sm text-slate-400">
                  <CircleCheck size={16} /> Transactions
                </span>
                <span className="text-sm font-semibold">
                  {selectedUser.transactions}
                </span>
              </div>
            </div>

            <button
              onClick={() => setSelectedUser(null)}
              className="mt-6 w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold transition hover:bg-blue-500"
            >
              Close Details
            </button>
          </div>
        </div>
      )}

      {/* ADD USER MODAL */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => !saving && setShowAddModal(false)}
        >
          <form
            onSubmit={handleAddUser}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0c203b] p-6 shadow-2xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">Add New User</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Enter the new user's details
                </p>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-white/10"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Full Name
                </label>
                <input
                  required
                  value={newUser.name}
                  onChange={(e) =>
                    setNewUser({ ...newUser, name: e.target.value })
                  }
                  placeholder="Enter full name"
                  className="w-full rounded-xl border border-white/10 bg-[#172d49] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Email Address
                </label>
                <input
                  required
                  type="email"
                  value={newUser.email}
                  onChange={(e) =>
                    setNewUser({ ...newUser, email: e.target.value })
                  }
                  placeholder="Enter email address"
                  className="w-full rounded-xl border border-white/10 bg-[#172d49] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Phone Number
                </label>
                <input
                  required
                  value={newUser.phone}
                  onChange={(e) =>
                    setNewUser({ ...newUser, phone: e.target.value })
                  }
                  placeholder="Enter phone number"
                  className="w-full rounded-xl border border-white/10 bg-[#172d49] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Password
                </label>
                <input
                  required
                  type="password"
                  minLength={6}
                  value={newUser.password}
                  onChange={(e) =>
                    setNewUser({ ...newUser, password: e.target.value })
                  }
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl border border-white/10 bg-[#172d49] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() => setShowAddModal(false)}
                className="flex-1 rounded-xl border border-white/10 bg-[#172d49] py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/10 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex-1 rounded-xl bg-blue-600 py-3 text-sm font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Adding..." : "Add User"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default ManageUsers;
