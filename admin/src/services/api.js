
const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

// =====================================
// COMMON API REQUEST - ADMIN
// =====================================

const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: "include",

    headers: {
      "Content-Type": "application/json",
      "X-App-Role": "admin",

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

// Get Current Admin
export const getCurrentUser = () =>
  apiRequest("/auth/me");

// Admin Logout
export const logoutUser = async () => {
  const response = await apiRequest("/auth/logout", {
    method: "POST",
  });

  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("role");

  return response;
};

// =====================================
// KEEP ALL YOUR OTHER EXISTING ADMIN API FUNCTIONS
// =====================================
