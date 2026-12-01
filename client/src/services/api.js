
const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

// =====================================
// COMMON API REQUEST - CLIENT
// =====================================

const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: "include",

    headers: {
      "Content-Type": "application/json",
      "X-App-Role": "client",

      ...(token && {
        Authorization: `Bearer ${token}`,
      }),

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

// Client Registration
export const registerUser = (userData) =>
  apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });

// Common Login - Client and Admin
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

// Logout
export const logoutUser = async () => {
  try {
    const response = await apiRequest("/auth/logout", {
      method: "POST",
    });

    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");

    window.dispatchEvent(new Event("authChanged"));

    return response;
  } catch (error) {
    throw error;
  }
};

// =====================================
// KEEP ALL YOUR OTHER EXISTING API FUNCTIONS
// =====================================
