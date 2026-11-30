
const API_URL = "http://localhost:5000/api";

// ==========================================
// COMMON API REQUEST FUNCTION
// ==========================================

const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem("token");

  const isFormData =
    typeof FormData !== "undefined" &&
    options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),

    "X-App-Role": "client",

    ...(token ? { Authorization: `Bearer ${token}` } : {}),

    ...options.headers,
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: "include",
  });

  let data = {};

  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    throw new Error(
      data.message ||
      data.error ||
      `API Error: ${response.status} ${response.statusText}`
    );
  }

  return data;
};

// ==========================================
// AUTHENTICATION APIs
// ==========================================

// Register Client
export const registerUser = (userData) =>
  apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });

// Login Client
export const loginUser = async (userData) => {
  const data = await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(userData),
  });

  if (data.success && data.token && data.user) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    localStorage.setItem("role", data.user.role);
  }

  return data;
};

// Get Current Logged-in User
export const getCurrentUser = () =>
  apiRequest("/auth/me");

// Logout Client
export const logoutUser = async () => {
  try {
    return await apiRequest("/auth/logout", {
      method: "POST",
    });
  } finally {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
  }
};

// ==========================================
// CLIENT DASHBOARD APIs
// ==========================================

export const getClientDashboard = () =>
  apiRequest("/dashboard/client");

export const getDashboard = getClientDashboard;

// ==========================================
// PROFILE APIs
// ==========================================

export const getClientProfile = () =>
  apiRequest("/users/profile");

export const getMyProfile = getClientProfile;

export const updateClientProfile = (data) =>
  apiRequest("/users/profile", {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const updateProfile = updateClientProfile;
export const updateMyProfile = updateClientProfile;

export const changePassword = (data) =>
  apiRequest("/users/change-password", {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const changeMyPassword = changePassword;

// ==========================================
// TRANSACTION APIs
// ==========================================

// Client: Get My Transactions
export const getClientTransactions = () =>
  apiRequest("/transactions/my");

export const getTransactions = getClientTransactions;

// Admin: Get All Transactions
export const getAllTransactions = () =>
  apiRequest("/transactions/admin/all");

// Add Transaction
export const addTransaction = (data) =>
  apiRequest("/transactions", {
    method: "POST",
    body: JSON.stringify(data),
  });

// Client: Get Single Transaction
export const getTransactionById = (id) =>
  apiRequest(`/transactions/my/${id}`);

// Client: Update Transaction
export const updateTransaction = (id, data) =>
  apiRequest(`/transactions/my/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

// Client: Delete Transaction
export const deleteTransaction = (id) =>
  apiRequest(`/transactions/my/${id}`, {
    method: "DELETE",
  });

// ==========================================
// INCOME APIs
// ==========================================

export const getIncome = () =>
  apiRequest("/income/my");

export const getIncomes = getIncome;

export const addIncome = (data) =>
  apiRequest("/income", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateIncome = (id, data) =>
  apiRequest(`/income/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteIncome = (id) =>
  apiRequest(`/income/${id}`, {
    method: "DELETE",
  });

// ==========================================
// EXPENSE APIs
// ==========================================

export const getExpenses = () =>
  apiRequest("/expenses/my");

export const getExpense = getExpenses;

export const addExpense = (data) =>
  apiRequest("/expenses", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateExpense = (id, data) =>
  apiRequest(`/expenses/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteExpense = (id) =>
  apiRequest(`/expenses/${id}`, {
    method: "DELETE",
  });

// ==========================================
// SAVINGS GOALS API
// ==========================================

// Get All Savings Goals
export const getSavingsGoals = () =>
  apiRequest("/savings/my");

// Create Savings Goal
export const addSavingsGoal = (data) =>
  apiRequest("/savings", {
    method: "POST",
    body: JSON.stringify(data),
  });

// Update Savings Goal
export const updateSavingsGoal = (id, data) =>
  apiRequest(`/savings/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

// Delete Savings Goal
export const deleteSavingsGoal = (id) =>
  apiRequest(`/savings/${id}`, {
    method: "DELETE",
  });

// ==========================================
// SAVINGS TRANSACTIONS API
// ==========================================

// Get All Savings Transactions
export const getSavings = () =>
  apiRequest("/savings/transactions/my");

// Add Savings Contribution
export const addSaving = (data) =>
  apiRequest("/savings/transactions", {
    method: "POST",
    body: JSON.stringify(data),
  });

// Delete Savings Contribution
export const deleteSaving = (id) =>
  apiRequest(`/savings/transactions/${id}`, {
    method: "DELETE",
  });

// ==========================================
// BUDGET APIs
// ==========================================

export const getBudgets = () =>
  apiRequest("/budgets/my");

export const getBudgetById = (id) =>
  apiRequest(`/budgets/my/${id}`);

export const addBudget = (data) =>
  apiRequest("/budgets", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateBudget = (id, data) =>
  apiRequest(`/budgets/my/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteBudget = (id) =>
  apiRequest(`/budgets/my/${id}`, {
    method: "DELETE",
  });

// ==========================================
// CATEGORY APIs
// ==========================================

// Client: Active Categories
export const getActiveCategories = () =>
  apiRequest("/categories/active");

export const getCategories = getActiveCategories;

// Admin: All Categories
export const getAllCategories = () =>
  apiRequest("/categories/admin/all");

// Add Category
export const addCategory = (data) =>
  apiRequest("/categories", {
    method: "POST",
    body: JSON.stringify(data),
  });

// Update Category
export const updateCategory = (id, data) =>
  apiRequest(`/categories/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

// Delete Category
export const deleteCategory = (id) =>
  apiRequest(`/categories/${id}`, {
    method: "DELETE",
  });

// ==========================================
// SETTINGS APIs
// ==========================================

export const getSettings = () =>
  apiRequest("/settings");

export const updateSettings = (data) =>
  apiRequest("/settings", {
    method: "PUT",
    body: JSON.stringify(data),
  });

// ==========================================
// USER MANAGEMENT APIs
// ==========================================

export const getAllUsers = () =>
  apiRequest("/users");

export const getUserById = (id) =>
  apiRequest(`/users/${id}`);

export const createUser = (data) =>
  apiRequest("/users", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateUserStatus = (id, data) =>
  apiRequest(`/users/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const deleteUser = (id) =>
  apiRequest(`/users/${id}`, {
    method: "DELETE",
  });

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default apiRequest;
