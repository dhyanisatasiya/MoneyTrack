
const API_URL = (
  import.meta.env.VITE_API_URL ||
  "https://moneytrack-1jqk.onrender.com/api"
).replace(/\/$/, "");

// =====================================
// REMOVE OLD ADMIN DATA FROM CLIENT STORAGE
// =====================================

if (localStorage.getItem("role") === "admin") {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("role");
}

// =====================================
// COMMON API REQUEST - CLIENT
// =====================================

const apiRequest = async (endpoint, options = {}) => {
  const savedRole = localStorage.getItem("role");

  // Only use a Client token in the Client application.
  const token =
    savedRole === "user" || savedRole === "client"
      ? localStorage.getItem("token")
      : null;

  const isFormData = options.body instanceof FormData;

  const headers = {
    "X-App-Role": "client",

    ...(token && {
      Authorization: `Bearer ${token}`,
    }),

    ...options.headers,
  };

  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    headers,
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

export const registerUser = (userData) =>
  apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });

// Login API does NOT save credentials.
// Login.jsx saves credentials only for Client users.

export const loginUser = (userData) =>
  apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(userData),
  });

export const getCurrentUser = () =>
  apiRequest("/auth/me");

export const logoutUser = async () => {
  const response = await apiRequest("/auth/logout", {
    method: "POST",
  });

  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("role");

  window.dispatchEvent(new Event("authChanged"));

  return response;
};

// =====================================
// DASHBOARD APIs
// =====================================

export const getDashboard = () =>
  apiRequest("/dashboard/client");

export const getClientDashboard = () =>
  apiRequest("/dashboard/client");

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

export const updateProfile = (profileData) =>
  updateMyProfile(profileData);

export const changeMyPassword = (passwordData) =>
  apiRequest("/users/change-password", {
    method: "PUT",
    body: JSON.stringify(passwordData),
  });

// =====================================
// TRANSACTION APIs
// =====================================

export const getTransactions = () =>
  apiRequest("/transactions/my");

export const getClientTransactions = () =>
  apiRequest("/transactions/my");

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

export const getIncomes = () =>
  apiRequest("/income/my");

export const addIncome = (incomeData) =>
  apiRequest("/income", {
    method: "POST",
    body: JSON.stringify(incomeData),
  });

export const updateIncome = (id, incomeData) =>
  apiRequest(`/income/${id}`, {
    method: "PUT",
    body: JSON.stringify(incomeData),
  });

export const deleteIncome = (id) =>
  apiRequest(`/income/${id}`, {
    method: "DELETE",
  });

// =====================================
// EXPENSE APIs
// =====================================

export const getExpenses = () =>
  apiRequest("/expenses/my");

export const getExpense = () =>
  getExpenses();

export const addExpense = (expenseData) =>
  apiRequest("/expenses", {
    method: "POST",
    body: JSON.stringify(expenseData),
  });

export const updateExpense = (id, expenseData) =>
  apiRequest(`/expenses/${id}`, {
    method: "PUT",
    body: JSON.stringify(expenseData),
  });

export const deleteExpense = (id) =>
  apiRequest(`/expenses/${id}`, {
    method: "DELETE",
  });

// =====================================
// SAVINGS GOALS APIs
// =====================================

export const getSavingsGoals = () =>
  apiRequest("/savings/my");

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
// SAVINGS TRANSACTIONS APIs
// =====================================

export const getSavings = () =>
  apiRequest("/savings/transactions/my");

export const addSaving = (savingData) =>
  apiRequest("/savings/transactions", {
    method: "POST",
    body: JSON.stringify(savingData),
  });

export const deleteSaving = (id) =>
  apiRequest(`/savings/transactions/${id}`, {
    method: "DELETE",
  });

// =====================================
// BUDGET APIs
// =====================================

export const getBudgets = () =>
  apiRequest("/budgets/my");

export const getBudgetById = (id) =>
  apiRequest(`/budgets/my/${id}`);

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
// CATEGORY APIs
// =====================================

export const getCategories = () =>
  apiRequest("/categories/active");

export const getAllCategories = () =>
  apiRequest("/categories/active");

export const getActiveCategories = () =>
  apiRequest("/categories/active");

export const addCategory = (categoryData) =>
  apiRequest("/categories", {
    method: "POST",
    body: JSON.stringify(categoryData),
  });

export const updateCategory = (id, categoryData) =>
  apiRequest(`/categories/${id}`, {
    method: "PUT",
    body: JSON.stringify(categoryData),
  });

export const deleteCategory = (id) =>
  apiRequest(`/categories/${id}`, {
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
// USERS APIs
// =====================================

export const getUsers = () =>
  apiRequest("/users");

export const getUserById = (id) =>
  apiRequest(`/users/${id}`);

export const updateUser = (id, userData) =>
  apiRequest(`/users/${id}`, {
    method: "PUT",
    body: JSON.stringify(userData),
  });

export const deleteUser = (id) =>
  apiRequest(`/users/${id}`, {
    method: "DELETE",
  });

// =====================================
// DEFAULT EXPORT
// =====================================

export default apiRequest;
