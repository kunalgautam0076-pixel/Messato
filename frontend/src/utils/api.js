import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
  withCredentials: true,
});

// Attach token automatically
API.interceptors.request.use((config) => {
  const adminToken = localStorage.getItem("adminToken");
  const token = localStorage.getItem("token");
  const vendorToken = localStorage.getItem("vendorToken"); // ✅ ADD THIS

  if (adminToken) {
    config.headers.Authorization = `Bearer ${adminToken}`;
  } else if (vendorToken) {  // ✅ ADD THIS BLOCK
    config.headers.Authorization = `Bearer ${vendorToken}`;
  } else if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default API;
