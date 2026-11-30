
const API_URL = "http://localhost:5000/api";

// =====================================
// COMMON API REQUEST - ADMIN
// =====================================

const apiRequest = async (endpoint, options = {}) => {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,

    // Send Admin HttpOnly cookie
    credentials: "include",

    headers: {
      "Content-Type": "application/json",

      // Identify this request as Admin app
      "X-App-Role": "admin",

      ...options.headers,
    },
  });

  const text = await response.text();

  let data = {};

  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error("Invalid server response.");
  }

  if (!response.ok) {
    throw new Error(
      data.message || `Request failed with status ${response.status}`
    );
  }

  return data;
};

// =====================================
// AUTH APIs
// =====================================

// Get logged-in user
export const getCurrentUser = () =>
  apiRequest("/users/profile");

// Logout
export const logoutUser = async () => {
  try {
    const response = await apiRequest("/auth/logout", {
      method: "POST",
    });

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    return response;
  } catch (error) {
    throw error;
  }
};

// =====================================
// DASHBOARD APIs
// =====================================

export const getAdminDashboard = () =>
  apiRequest("/dashboard/admin");

export const getDashboardStats = () =>
  apiRequest("/dashboard/admin");

// =====================================
// PROFILE APIs
// =====================================

export const getMyProfile = () =>
  apiRequest("/users/profile");

export const updateMyProfile = (profileData) =>
  apiRequest("/users/profile", {
    method: "PUT",
    body: JSON.stringify(profileData),
  });

export const changeMyPassword = (passwordData) =>
  apiRequest("/users/change-password", {
    method: "PUT",
    body: JSON.stringify(passwordData),
  });

// =====================================
// USER MANAGEMENT APIs
// =====================================

export const getAllUsers = () =>
  apiRequest("/users");

export const getUserById = (id) =>
  apiRequest(`/users/${id}`);

export const createUser = (userData) =>
  apiRequest("/users", {
    method: "POST",
    body: JSON.stringify(userData),
  });

export const updateUserStatus = (id, status) =>
  apiRequest(`/users/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });

export const deleteUser = (id) =>
  apiRequest(`/users/${id}`, {
    method: "DELETE",
  });

// =====================================
// TRANSACTION APIs
// =====================================

export const getAllTransactions = () =>
  apiRequest("/transactions/admin/all");

export const getTransactionById = (id) =>
  apiRequest(`/transactions/my/${id}`);

export const addTransaction = (transactionData) =>
  apiRequest("/transactions", {
    method: "POST",
    body: JSON.stringify(transactionData),
  });

export const updateTransaction = (id, transactionData) =>
  apiRequest(`/transactions/my/${id}`, {
    method: "PUT",
    body: JSON.stringify(transactionData),
  });

export const deleteTransaction = (id) =>
  apiRequest(`/transactions/my/${id}`, {
    method: "DELETE",
  });

// =====================================
// INCOME APIs
// =====================================

export const getAllIncome = () =>
  apiRequest("/transactions/admin/all?type=income");

export const addIncome = (incomeData) =>
  apiRequest("/transactions", {
    method: "POST",
    body: JSON.stringify({
      ...incomeData,
      type: "income",
    }),
  });

// =====================================
// EXPENSE APIs
// =====================================

export const getAllExpenses = () =>
  apiRequest("/transactions/admin/all?type=expense");

export const addExpense = (expenseData) =>
  apiRequest("/transactions", {
    method: "POST",
    body: JSON.stringify({
      ...expenseData,
      type: "expense",
    }),
  });

// =====================================
// CATEGORY APIs
// =====================================

// Client / Active Categories
// GET /api/categories/active
export const getCategories = () =>
  apiRequest("/categories/active");

// Admin / All Categories
// GET /api/categories/admin/all
export const getAllCategories = () =>
  apiRequest("/categories/admin/all");

// Admin / Add Category
// POST /api/categories
export const addCategory = (categoryData) =>
  apiRequest("/categories", {
    method: "POST",
    body: JSON.stringify(categoryData),
  });

// Admin / Update Category
// PUT /api/categories/:id
export const updateCategory = (id, categoryData) =>
  apiRequest(`/categories/${id}`, {
    method: "PUT",
    body: JSON.stringify(categoryData),
  });

// Admin / Delete Category
// DELETE /api/categories/:id
export const deleteCategory = (id) =>
  apiRequest(`/categories/${id}`, {
    method: "DELETE",
  });

// =====================================
// SAVINGS APIs
// =====================================

export const getSavingsGoals = () =>
  apiRequest("/savings");

export const getAllSavings = () =>
  apiRequest("/savings");

export const addSavingsGoal = (savingData) =>
  apiRequest("/savings", {
    method: "POST",
    body: JSON.stringify(savingData),
  });

export const updateSavingsGoal = (id, savingData) =>
  apiRequest(`/savings/${id}`, {
    method: "PUT",
    body: JSON.stringify(savingData),
  });

export const deleteSavingsGoal = (id) =>
  apiRequest(`/savings/${id}`, {
    method: "DELETE",
  });

// =====================================
// BUDGET APIs
// =====================================

export const getBudgets = () =>
  apiRequest("/budgets");

export const getAllBudgets = () =>
  apiRequest("/budgets");

export const addBudget = (budgetData) =>
  apiRequest("/budgets", {
    method: "POST",
    body: JSON.stringify(budgetData),
  });

export const updateBudget = (id, budgetData) =>
  apiRequest(`/budgets/${id}`, {
    method: "PUT",
    body: JSON.stringify(budgetData),
  });

export const deleteBudget = (id) =>
  apiRequest(`/budgets/${id}`, {
    method: "DELETE",
  });

// =====================================
// SETTINGS APIs
// =====================================

export const getSettings = () =>
  apiRequest("/settings");

export const updateSettings = (settingsData) =>
  apiRequest("/settings", {
    method: "PUT",
    body: JSON.stringify(settingsData),
  });

// =====================================
// DEFAULT EXPORT
// =====================================

const api = {
  // Auth
  getCurrentUser,
  logoutUser,

  // Dashboard
  getAdminDashboard,
  getDashboardStats,

  // Profile
  getMyProfile,
  updateMyProfile,
  changeMyPassword,

  // Users
  getAllUsers,
  getUserById,
  createUser,
  updateUserStatus,
  deleteUser,

  // Transactions
  getAllTransactions,
  getTransactionById,
  addTransaction,
  updateTransaction,
  deleteTransaction,

  // Income
  getAllIncome,
  addIncome,

  // Expense
  getAllExpenses,
  addExpense,

  // Categories
  getCategories,
  getAllCategories,
  addCategory,
  updateCategory,
  deleteCategory,

  // Savings
  getSavingsGoals,
  getAllSavings,
  addSavingsGoal,
  updateSavingsGoal,
  deleteSavingsGoal,

  // Budgets
  getBudgets,
  getAllBudgets,
  addBudget,
  updateBudget,
  deleteBudget,

  // Settings
  getSettings,
  updateSettings,
};

export default api;
