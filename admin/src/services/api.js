import axios from "axios";

/* =========================
   AXIOS INSTANCE
========================= */
const API = axios.create({
  baseURL: "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});


/* =========================
   🔐 ADMIN TOKEN AUTO ATTACH
========================= */
API.interceptors.request.use(
  (config) => {
    const adminToken = localStorage.getItem("adminToken");

    if (adminToken) {
      config.headers.Authorization = `Bearer ${adminToken}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

/* =========================
   AUTH HELPERS
========================= */
export const adminLogin = async (email, password) => {
  const res = await fetch("http://localhost:5000/api/admin/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();

  // ✅ SAVE TOKEN CORRECTLY
  if (data.token) {
    localStorage.setItem("adminToken", data.token);
  }

  return data;
};

export const getAdminToken = () => {
  return localStorage.getItem("adminToken");
};

export const adminLogout = () => {
  localStorage.removeItem("adminToken");
};

export default API;