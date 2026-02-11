// // src/utils/api.js
// const BASE_URL = "http://localhost:5000";

// export const fetchNearbyVendors = async (lat, lng) => {
//   const res = await fetch(
//     `${BASE_URL}/vendors/nearby?lat=${lat}&lng=${lng}`
//   );

//   if (!res.ok) {
//     throw new Error("Failed to fetch vendors");
//   }

//   return res.json();
// };


import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
  withCredentials: true,
});

/* ============================
   🔐 ATTACH TOKEN AUTOMATICALLY
============================ */
API.interceptors.request.use(
  (config) => {
    const adminToken = localStorage.getItem("adminToken");
    const vendorToken = localStorage.getItem("vendorToken");
    const userToken = localStorage.getItem("token");

    if (adminToken) {
      config.headers.Authorization = `Bearer ${adminToken}`;
    } else if (vendorToken) {
      config.headers.Authorization = `Bearer ${vendorToken}`;
    } else if (userToken) {
      config.headers.Authorization = `Bearer ${userToken}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default API;
