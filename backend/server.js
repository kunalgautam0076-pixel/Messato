
// require("dotenv").config();

// const express = require("express");
// const cors = require("cors");
// const session = require("express-session");
// const cookieParser = require("cookie-parser");
// const MySQLStore = require("express-mysql-session")(session);
// const dotenv = require("dotenv");
// const { URL } = require("url");
// const paymentRoutes = require("./routes/PaymentRoutes");
// // require("dotenv").config({ path: "./.env" });
// // require("dotenv").config();
// dotenv.config();
// // require("dotenv").config();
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
// app.use(express.urlencoded({ extended: true }));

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
// // app.use("/api/vendor", require("./routes/vendorRoutes"));

// app.use("/api/payment", require("./routes/PaymentRoutes"));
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


// const express = require("express");
// const dotenv = require("dotenv");
// dotenv.config();
// const cors = require("cors");
// const db = require("./config/db");

// const session = require("express-session");
// const cookieParser = require("cookie-parser");
// const MySQLStore = require("express-mysql-session")(session);
// const { URL } = require("url");
// const http = require("http");

// const { Server } = require("socket.io");

// // require("socket.io");

// const app = express();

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

// /* =========================
//    🔹 CORS
// ========================= */
// const allowedOrigins = [
//   "http://localhost:5173",
//   "http://localhost:5174",
// ];

// app.use(
//   cors({
//     origin: "http://localhost:5174", // 👈 React/Vite ka exact URL
//     credentials: true,               // 👈 VERY IMPORTANT
//     methods: ["GET", "POST", "PUT", "DELETE"],
//   })
// );


// app.options("/api/admin/auth/login", cors({
//   origin: "http://localhost:5173",
//   credentials: true,
// }));






// /* =========================
//    🔹 GLOBAL MIDDLEWARES
// ========================= */
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// app.use(cookieParser());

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


// app.use(
//   session({
//     secret: "dev-secret",
//     resave: false,
//     saveUninitialized: false,
//   })
// );



// /* =========================
//    🔹 ROUTES (MOUNTED ONCE)
// ========================= */

// app.use("/api/auth", require("./routes/authRoutes"));
// app.use("/api/vendor", require("./routes/vendorRoutes"));
// app.use("/api/orders", require("./routes/orderRoutes"));
// app.use("/api/profile", require("./routes/profileRoutes"));
// app.use("/api/user",require("./routes/userRoutes"));
// // app.use("/api/payment", require("./routes/paymentRoutes"));
// app.use("/api/payment",require("./routes/paymentRoutes"));
// app.use("/api/subscriptions", require("./routes/subscriptionRoutes"));
// app.use ("/api/menu", require("./routes/menuRoutes"));
// app.use("/api", require("./routes/uploadRoutes"));
// app.use("/api", require("./routes/otpRoutes"));
// app.use("/api/notifications", require("./routes/notificationRoutes"));
// app.use("/api/map",require("./routes/mapRoutes"));
// /* ===== ADMIN ROUTES ===== */
// app.use("/api/admin/auth", require("./routes/adminAuth.routes"));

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
// // app.use("/api/vendor", require("./routes/vendorRoutes"));

// app.use("/api/payment", require("./routes/paymentRoutes"));
// app.use("/api/subscriptions", require("./routes/subscriptionRoutes"));
// app.use("/api/admin/audit", require("./routes/adminAudit"));
// app.use("/uploads", express.static("uploads"));

// app.use("/api/admin/notifications",require("./routes/adminNotifications"));

// /* =========================
//    🔹 HEALTH CHECK
// ========================= */
// app.get("/", (req, res) => {
//   res.send("🚀 Messato Backend API is running");
// });


// const server = http.createServer(app);

// const io = new Server(server, {
//   cors: {
//     origin: allowedOrigins,
//     credentials: true,
//   },
// });
// io.on("connection", (socket) => {
//   console.log("🟢 Socket connected:", socket.id);

//   socket.on("join", (userId) => {
//     socket.join(`user_${userId}`);
//     console.log(`👤 User joined room user_${userId}`);
//   });

//   socket.on("disconnect", () => {
//     console.log("🔴 Socket disconnected:", socket.id);
//   });
// });

// /* 🔥 EXPORT IO FOR CONTROLLERS */
// module.exports.io = io;
// /* =========================
//    🔹 SERVER
// ========================= */
// const PORT = process.env.PORT || 5000;
// // app.listen(PORT, () => {
// //   console.log(`🚀 Server running on port ${PORT}`);
// // });
// server.listen(PORT, () => {
//   console.log(`🚀 Server + Socket.IO running on port ${PORT}`);
// });

// app.get("/api/health/db", async (req, res) => {
//   try {
//     await db.promise().query("SELECT 1");
//     res.json({ status: "OK", db: "CONNECTED" });
//   } catch (err) {
//     console.error("DB HEALTH ERROR:", err.message);
//     res.status(500).json({ status: "FAIL", db: "DOWN" });
//   }
// });

// app.use(
//   "/uploads",
//   express.static("uploads", {
//     setHeaders: (res) => {
//       res.set("Access-Control-Allow-Origin", "*");
//     },
//   })
// );


// /* =========================
//    🔹 CRON JOBS
// ========================= */
// require("./cron/subscriptionExpiryCron");

// // module.exports = app;


process.on("uncaughtException", (err) => {
  console.error("❌ UNCAUGHT EXCEPTION:", err);
});

process.on("unhandledRejection", (err) => {
  console.error("❌ UNHANDLED PROMISE REJECTION:", err);
});

const express = require("express");
const dotenv = require("dotenv");
dotenv.config();
const cors = require("cors");
const db = require("./config/db");

const session = require("express-session");
const cookieParser = require("cookie-parser");
const MySQLStore = require("express-mysql-session")(session);
const { URL } = require("url");
const http = require("http");

const { Server } = require("socket.io");

const app = express();

/* =========================
   🔹 ENV CHECK
========================= */
if (!process.env.MYSQL_SERVICE_URL) {
  throw new Error("❌ MYSQL_SERVICE_URL is not loaded");
}

console.log("ENV CHECK → MYSQL_SERVICE_URL =", process.env.MYSQL_SERVICE_URL);

/* =========================
   🔹 ALLOWED ORIGINS (FINAL & SAFE)
========================= */
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
];

/* =========================
   🔹 CORS
========================= */
app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true); // server tools / curl
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  })
);

/*
❌ THIS LINE WAS BREAKING LOGIN WITH CREDENTIALS
❌ It injects: Access-Control-Allow-Origin: *
❌ Browser blocks credentials requests

app.use(cors());
*/

/* =========================
   🔹 GLOBAL MIDDLEWARES
========================= */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use("/api/payment", paymentRoutes);
app.use("/api/location", locationRoutes);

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

console.log("✅ SESSION DB CONFIG:", sessionDbConfig);

const sessionStore = new MySQLStore({
  ...sessionDbConfig,
  createDatabaseTable: true,
  clearExpired: true,
});

sessionStore
  .onReady()
  .then(() => console.log("✅ MySQL session store ready"))
  .catch((err) => console.error("❌ Session store error:", err));

/* =========================
   🔹 SESSION MIDDLEWARE
========================= */
app.use(
  session({
    name: "messato.sid",
    secret: "dev-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false, // localhost
      secure: false,
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
    },
  })
);

/* =========================
   🔹 API ROUTES
   🔹 ROUTES (UNCHANGED)
========================= */
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/vendor", require("./routes/vendorRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/profile", require("./routes/profileRoutes"));
app.use("/api/user", require("./routes/userRoutes"));
app.use("/api/payment", require("./routes/paymentRoutes"));
app.use("/api/user", require("./routes/userRoutes"));
app.use("/api/payment", require("./routes/paymentRoutes"));
app.use("/api/subscriptions", require("./routes/subscriptionRoutes"));
app.use("/api/menu", require("./routes/menuRoutes"));
app.use("/api/menu", require("./routes/menuRoutes"));
app.use("/api", require("./routes/uploadRoutes"));
app.use("/api", require("./routes/otpRoutes"));
app.use("/api/notifications", require("./routes/notificationRoutes"));
app.use("/api/map",  require("./routes/mapRoutes"));


/* ===== ADMIN ROUTES ===== */
app.use("/api/admin/auth", require("./routes/adminAuth.routes"));
app.use("/api/admin/dashboard", require("./routes/adminDashboard"));
app.use("/api/admin/users", require("./routes/adminUsers"));
app.use("/api/admin/vendors", require("./routes/adminVendors"));
app.use("/api/admin/orders", require("./routes/adminOrders"));
app.use("/api/admin/charts", require("./routes/adminCharts"));
app.use("/api/admin/notifications", require("./routes/adminNotifications"));
app.use("/api/admin/audit", require("./routes/adminAudit"));

/* =========================
   🔹 UPLOADS (CREDENTIAL SAFE)
========================= */
app.use(
  "/uploads",
  express.static("uploads", {
    setHeaders: (res, path, req) => {
      const origin = req.headers.origin;
      if (allowedOrigins.includes(origin)) {
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Access-Control-Allow-Credentials", "true");
      }
    },
  })
);

/* =========================
   🔹 ROOT
========================= */
app.get("/", (req, res) => {
  res.send("🚀 Messato Backend API is running");
});

/* =========================
   🔹 SERVER + SOCKET.IO
========================= */
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
  },
});

io.on("connection", (socket) => {
  console.log("🟢 Socket connected:", socket.id);

  socket.on("join", (userId) => {
    socket.join(`user_${userId}`);
    console.log(`👤 User joined room user_${userId}`);
  });

  socket.on("disconnect", () => {
    console.log("🔴 Socket disconnected:", socket.id);
  });
});

module.exports.io = io;

/* =========================
   🔹 START SERVER
========================= */
const PORT = process.env.PORT || 5000 ;

server.listen(PORT, () => {
  console.log(`🚀 Server + Socket.IO running on port ${PORT}`);
});

/* =========================
   🔹 START DB HEALTH CHECK
========================= */
app.get("/api/health/db", async (req, res) => {
  try {
    await db.promise().query("SELECT 1");
    res.json({ status: "OK", db: "CONNECTED" });
  } catch (err) {
    console.error("DB HEALTH ERROR:", err.message);
    res.status(500).json({ status: "FAIL", db: "DOWN" });
  }
});

/* =========================
   🔹 CRON JOBS
========================= */
require("./cron/subscriptionExpiryCron");
