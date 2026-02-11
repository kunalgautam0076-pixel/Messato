require("dotenv").config();

const express = require("express");
const cors = require("cors");
const session = require("express-session");
const cookieParser = require("cookie-parser");
const MySQLStore = require("express-mysql-session")(session);
const { URL } = require("url");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);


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
   🔹 ALLOWED ORIGINS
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
   🔹 SESSION DATABASE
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
  .then(() => console.log("✅ MySQL session store ready"))
  .catch((err) =>
    console.error("❌ Session store error:", err)
  );
const io = new Server(server, {
  cors: {
    origin: true,          // ✅ allow same origin
    methods: ["GET", "POST"],
    credentials: true,
  },
  transports: ["websocket", "polling"], // ✅ CRITICAL
});


// 🔥 Initialize socket logic
require("./socket")(io);

/* =========================
   🔹 SESSION MIDDLEWARE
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
      secure: false, // true only for HTTPS
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 24,
    },
  })
);

/* =========================
   🔹 API ROUTES
========================= */
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/vendor", require("./routes/vendorRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/profile", require("./routes/profileRoutes"));
app.use("/api/user", require("./routes/userRoutes"));
app.use("/api/payment", require("./routes/PaymentRoutes"));
app.use("/api/subscriptions", require("./routes/subscriptionRoutes"));
app.use("/api/menu", require("./routes/menuRoutes"));
app.use("/api", require("./routes/uploadRoutes"));
// app.use("/uploads", express.static("uploads"));
app.use("/uploads", express.static("uploads"));
// app.use("*", serveReactApp);
app.use("/api", require("./routes/otpRoutes"));
app.use("/api/notifications", require("./routes/notificationRoutes"));
app.use("/api/map", require("./routes/mapRoutes"));

/* ===== ADMIN ROUTES ===== */
app.use("/api/admin/auth", require("./routes/adminAuth"));
app.use("/api/admin/dashboard", require("./routes/adminDashboard"));
app.use("/api/admin/users", require("./routes/adminUsers"));
app.use("/api/admin/vendors", require("./routes/adminVendors"));
app.use("/api/admin/orders", require("./routes/adminOrders"));
app.use("/api/admin/charts", require("./routes/adminCharts"));
app.use("/api/admin/audit", require("./routes/adminAudit"));
app.use("/api/admin/notifications", require("./routes/adminNotifications"));

/* =========================
   🔹 HEALTH CHECK
========================= */
app.get("/", (req, res) => {
  res.send("🚀 Messato Backend API is running");
});

/* =========================
   🔹 START SERVER
========================= */
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server + Socket.IO running on port ${PORT}`);
});


/* =========================
   🔹 CRON JOBS
========================= */
require("./cron/subscriptionExpiryCron");
