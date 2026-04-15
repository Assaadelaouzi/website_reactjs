import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// =====================
// REQUEST INTERCEPTOR
// =====================
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// =====================
// RESPONSE INTERCEPTOR
// =====================
API.interceptors.response.use(
  (response) => response,

  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message?.toLowerCase() || "";

    // Handle auth errors
    if (
      status === 401 ||
      status === 403 ||
      message.includes("token expired") ||
      message.includes("invalid token")
    ) {
      console.warn("🔐 Auth error - logging out user");

      localStorage.removeItem("token");

      // safer SPA redirect (no full reload)
      if (window.location.pathname !== "/admin/login") {
        window.location.replace("/admin/login");
      }
    }

    return Promise.reject(error);
  }
);

export default API;
