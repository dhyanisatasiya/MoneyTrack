
const API_URL = (
  import.meta.env.VITE_API_URL ||
  "https://moneytrack-1jqk.onrender.com/api"
).replace(/\/$/, "");

// =====================================
// COMMON API REQUEST - ADMIN
// =====================================

const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem("token");

  const isFormData = options.body instanceof FormData;

  const headers = {
    "X-App-Role": "admin",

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
// ADMIN DASHBOARD APIs
// =====================================

export const getAdminDashboard = () =>
  apiRequest("/dashboard/admin");

// =====================================
// MANAGE USERS APIs
// =====================================

export const getAllUsers = () =>
  apiRequest("/users");

export const createUser = (userData) =>
  apiRequest("/users", {
    method: "POST",
    body: JSON.stringify(userData),
  });

export const updateUser = (id, userData) =>
  apiRequest(`/users/${id}`, {
    method: "PUT",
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
// ADMIN TRANSACTIONS APIs
// =====================================

export const getAllTransactions = () =>
  apiRequest("/transactions/admin/all");

// =====================================
// CATEGORY APIs
// =====================================

export const getAllCategories = () =>
  apiRequest("/categories/admin/all");

export const getActiveCategories = () =>
  apiRequest("/categories/active");

export const createCategory = (categoryData) =>
  apiRequest("/categories", {
    method: "POST",
    body: JSON.stringify(categoryData),
  });

export const addCategory = (categoryData) =>
  createCategory(categoryData);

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
// DEFAULT EXPORT
// =====================================

export default apiRequest;
