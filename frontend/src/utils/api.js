import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
  withCredentials: true,
});

// Attach token automatically
API.interceptors.request.use((config) => {
  const adminToken = localStorage.getItem("adminToken");
  const token = localStorage.getItem("token");

  // Priority: Admin → Normal User/Vendor (single token system)

  if (adminToken) {
    config.headers.Authorization = `Bearer ${adminToken}`;
  } else if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default API;
