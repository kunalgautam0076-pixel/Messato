
// require("dotenv").config();

// const express = require("express");
// const cors = require("cors");
// const session = require("express-session");
// const cookieParser = require("cookie-parser");
// const MySQLStore = require("express-mysql-session")(session);
// const dotenv = require("dotenv");
// const { URL } = require("url");
// const paymentRoutes = require("./routes/PaymentRoutes");
// require("dotenv").config();
// // dotenv.config();

// /* =========================
//    🔹 ENV CHECK
// ========================= */
// if (!process.env.MYSQL_SERVICE_URL) {
//   throw new Error("❌ MYSQL_SERVICE_URL is not loaded");
// }

// console.log(
//   "ENV CHECK → MYSQL_SERVICE_URL =",
//   process.env.MYSQL_SERVICE_URL
// );

// const app = express();

// /* =========================
//    🔹 CORS (FIXED ✅)
// ========================= */
// const allowedOrigins = [
//   "http://localhost:5173", // ✅ current frontend
//   "http://localhost:5174", // ✅ optional (older dev)
// ];

// app.use(
//   cors({
//     origin: function (origin, callback) {
//       // allow requests with no origin (Postman, mobile apps)
//       if (!origin) return callback(null, true);

//       if (allowedOrigins.includes(origin)) {
//         return callback(null, true);
//       }

//       return callback(
//         new Error("CORS policy: This origin is not allowed")
//       );
//     },
//     credentials: true,
//   })
// );

// /* =========================
//    🔹 GLOBAL MIDDLEWARES
// ========================= */
// app.use(express.json());
// app.use(cookieParser());
// app.use("/api/payment", paymentRoutes);
// /* =========================
//    🔹 SESSION DB CONFIG
// ========================= */
// const dbUrl = new URL(process.env.MYSQL_SERVICE_URL);

// const sessionDbConfig = {
//   host: dbUrl.hostname,
//   port: dbUrl.port,
//   user: dbUrl.username,
//   password: dbUrl.password,
//   database: dbUrl.pathname.replace("/", ""),
//   ssl: { rejectUnauthorized: false },
// };

// console.log("✅ SESSION DB CONFIG:", {
//   host: sessionDbConfig.host,
//   user: sessionDbConfig.user,
//   database: sessionDbConfig.database,
// });

// const sessionStore = new MySQLStore({
//   ...sessionDbConfig,
//   createDatabaseTable: true,
//   schema: {
//     tableName: "sessions",
//     columnNames: {
//       session_id: "session_id",
//       expires: "expires",
//       data: "data",
//     },
//   },
//   clearExpired: true,
//   checkExpirationInterval: 15 * 60 * 1000,
// });

// sessionStore
//   .onReady()
//   .then(() =>
//     console.log("✅ MySQL session store connected & table ready")
//   )
//   .catch((err) =>
//     console.error("❌ Session store error:", err)
//   );

// /* =========================
//    🔹 SESSION
// ========================= */
// app.use(
//   session({
//     name: "messato_sid",
//     secret: process.env.SESSION_SECRET || "fallback_secret",
//     store: sessionStore,
//     resave: false,
//     saveUninitialized: false,
//     cookie: {
//       httpOnly: true,
//       secure: false, // 🔴 true only in HTTPS
//       sameSite: "lax",
//       maxAge: 1000 * 60 * 60 * 24,
//     },
//   })
// );

// /* =========================
//    🔹 ROUTES (MOUNT ONCE)
// ========================= */
// app.use("/api/auth", require("./routes/authRoutes"));
// app.use("/api/vendor", require("./routes/vendorRoutes"));
// app.use("/api/orders",require("./routes/orderRoutes"));
// app.use("/api/admin/auth", require("./routes/adminAuth"));
// app.use("/api/admin/audit", require("./routes/adminAudit"));

// app.use("/api/admin/dashboard", require("./routes/adminDashboard"));
// app.use("/api/admin/users", require("./routes/adminUsers"));
// app.use("/api/admin/vendors", require("./routes/adminVendors"));
// app.use("/api/admin/orders", require("./routes/adminOrders"));
// app.use("/api/admin/charts", require("./routes/adminCharts"));
// app.use(
//   "/api/admin/notifications",
//   require("./routes/adminNotifications")
// );

// app.use("/api/profile", require("./routes/profileRoutes"));
// app.use("/api/orders", require("./routes/orderRoutes"));
// app.use("/api", require("./routes/uploadRoutes"));
// app.use("/api", require("./routes/otpRoutes"));
// app.use("/api/payment", require("./routes/paymentRoutes"));
// app.use("/api/subscriptions", require("./routes/subscriptionRoutes"));
// app.use("/api/admin/audit", require("./routes/adminAudit"));




// /* =========================
//    🔹 HEALTH CHECK
// ========================= */
// app.get("/", (req, res) => {
//   res.send("🚀 Messato Backend API is running");
// });

// /* =========================
//    🔹 SERVER
// ========================= */
// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => {
//   console.log(`🚀 Server running on port ${PORT}`);
// });


// // 🔥 Subscription auto-expiry cron
// require("./cron/subscriptionExpiryCron");

// module.exports = app;


require("dotenv").config();

const express = require("express");
const cors = require("cors");
const session = require("express-session");
const cookieParser = require("cookie-parser");
const MySQLStore = require("express-mysql-session")(session);
const { URL } = require("url");

const app = express();

/* =========================
   🔹 ENV CHECK
========================= */
if (!process.env.MYSQL_SERVICE_URL) {
  throw new Error("❌ MYSQL_SERVICE_URL is not loaded");
}

console.log(
  "ENV CHECK → MYSQL_SERVICE_URL =",
  process.env.MYSQL_SERVICE_URL
);

/* =========================
   🔹 CORS
========================= */
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(
        new Error("CORS policy: This origin is not allowed")
      );
    },
    credentials: true,
  })
);

/* =========================
   🔹 GLOBAL MIDDLEWARES
========================= */
app.use(express.json());
app.use(cookieParser());

/* =========================
   🔹 SESSION DB CONFIG
========================= */
const dbUrl = new URL(process.env.MYSQL_SERVICE_URL);

const sessionDbConfig = {
  host: dbUrl.hostname,
  port: dbUrl.port,
  user: dbUrl.username,
  password: dbUrl.password,
  database: dbUrl.pathname.replace("/", ""),
  ssl: { rejectUnauthorized: false },
};

console.log("✅ SESSION DB CONFIG:", {
  host: sessionDbConfig.host,
  user: sessionDbConfig.user,
  database: sessionDbConfig.database,
});

const sessionStore = new MySQLStore({
  ...sessionDbConfig,
  createDatabaseTable: true,
  schema: {
    tableName: "sessions",
    columnNames: {
      session_id: "session_id",
      expires: "expires",
      data: "data",
    },
  },
  clearExpired: true,
  checkExpirationInterval: 15 * 60 * 1000,
});

sessionStore
  .onReady()
  .then(() =>
    console.log("✅ MySQL session store connected & table ready")
  )
  .catch((err) =>
    console.error("❌ Session store error:", err)
  );

/* =========================
   🔹 SESSION
========================= */
app.use(
  session({
    name: "messato_sid",
    secret: process.env.SESSION_SECRET || "fallback_secret",
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false, // true only in HTTPS
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 24,
    },
  })
);

/* =========================
   🔹 ROUTES (MOUNTED ONCE)
========================= */
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/vendor", require("./routes/vendorRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/profile", require("./routes/profileRoutes"));

app.use("/api/payment", require("./routes/paymentRoutes"));
app.use("/api/subscriptions", require("./routes/subscriptionRoutes"));

app.use("/api", require("./routes/uploadRoutes"));
app.use("/api", require("./routes/otpRoutes"));

/* ===== ADMIN ROUTES ===== */
app.use("/api/admin/auth", require("./routes/adminAuth"));
app.use("/api/admin/dashboard", require("./routes/adminDashboard"));
app.use("/api/admin/users", require("./routes/adminUsers"));
app.use("/api/admin/vendors", require("./routes/adminVendors"));
app.use("/api/admin/orders", require("./routes/adminOrders"));
app.use("/api/admin/charts", require("./routes/adminCharts"));
app.use("/api/admin/audit", require("./routes/adminAudit"));
app.use(
  "/api/admin/notifications",
  require("./routes/adminNotifications")
);

/* =========================
   🔹 HEALTH CHECK
========================= */
app.get("/", (req, res) => {
  res.send("🚀 Messato Backend API is running");
});

/* =========================
   🔹 SERVER
========================= */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

/* =========================
   🔹 CRON JOBS
========================= */
require("./cron/subscriptionExpiryCron");

module.exports = app;
