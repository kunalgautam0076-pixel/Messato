// import axios from "axios";

// /* =========================
//    AXIOS INSTANCE
// ========================= */
// const API = axios.create({
//   baseURL: "http://localhost:5000/api",
//   headers: {
//     "Content-Type": "application/json",
//   },
// });


// /* =========================
//    🔐 ADMIN TOKEN AUTO ATTACH
// ========================= */
// API.interceptors.request.use(
//   (config) => {
//     const adminToken = localStorage.getItem("adminToken");

//     if (adminToken) {
//       config.headers.Authorization = `Bearer ${adminToken}`;
//     }

//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// /* =========================
//    AUTH HELPERS
// ========================= */
// export const adminLogin = async (email, password) => {
//   const res = await fetch("http://localhost:5000/api/admin/auth/login", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ email, password }),
//   });

//   const data = await res.json();

//   // ✅ SAVE TOKEN CORRECTLY
//   if (data.token) {
//     localStorage.setItem("adminToken", data.token);
//   }

//   return data;
// };

// export const getAdminToken = () => {
//   return localStorage.getItem("adminToken");
// };

// export const adminLogout = () => {
//   localStorage.removeItem("adminToken");
// };

// export default API;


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

API.defaults.withCredentials = false;


/* =========================
   🔐 TOKEN AUTO ATTACH (ADMIN + USER)
========================= */
API.interceptors.request.use(
  (config) => {
    const adminToken = localStorage.getItem("adminToken");
    const userToken = localStorage.getItem("token");

    if (adminToken) {
      config.headers.Authorization = `Bearer ${adminToken}`;
    } else if (userToken) {
      config.headers.Authorization = `Bearer ${userToken}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

/* =========================
   ADMIN AUTH
========================= */
export const adminLogin = async (email, password) => {
  const res = await API.post("/admin/auth/login", {
    email,
    password,
  });

  if (res.data.token) {
    localStorage.setItem("adminToken", res.data.token);
  }

  return res.data;
};

/* =========================
   USER AUTH  ✅ ADDED
========================= */
export const userLogin = async (email, password) => {
  const res = await API.post("/auth/login", {
    email,
    password,
  });

  if (res.data.token) {
    localStorage.setItem("token", res.data.token);
    localStorage.setItem("user", JSON.stringify(res.data.user));
    localStorage.setItem("isLoggedIn", "true");
  }

  return res.data;
};

export const adminLogout = () => {
  localStorage.removeItem("adminToken");
};

export const userLogout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("isLoggedIn");
};




export default API;
