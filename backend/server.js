

process.env.TZ = "Asia/Kolkata";

const dotenv = require("dotenv");
dotenv.config();

/* =========================
   🔹 CORE MODULES
========================= */
const express = require("express");
const http = require("http");
const cors = require("cors");
const session = require("express-session");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");
const helmet = require("helmet");
const hpp = require("hpp");
const cron = require("node-cron");
const fs = require("fs");
const { URL } = require("url");
const { Server } = require("socket.io");
const db = require("./config/db");
const mongoose = require("mongoose");
const MongoStore = require("connect-mongo");
const adminEarnings = require("./routes/adminEarnings");
const adminAuthRoutes = require("./routes/adminAuth");
/* =========================
   🔹 CRON JOBS
========================= */
const runSettlement = require("./cron/settlementCron");
require("./cron/subscriptionExpiryCron");

cron.schedule("0 */1 * * *", () => {
  runSettlement();
});

/* =========================
   🔹 ERROR HANDLING
========================= */
process.on("uncaughtException", (err) => {
  console.error("❌ UNCAUGHT EXCEPTION:", err);
});

process.on("unhandledRejection", (err) => {
  console.error("❌ UNHANDLED PROMISE REJECTION:", err);
});

/* =========================
   🔹 ENV CHECK
========================= */
if (!process.env.MONGODB_URL) {
  throw new Error("❌ MONGODB_URL is not loaded");
}

/* =========================
   🔹 INIT APP
========================= */
const app = express();
const server = http.createServer(app);

/* =========================
   🔹 FILE FOLDERS
========================= */
if (!fs.existsSync("bills")) fs.mkdirSync("bills");
if (!fs.existsSync("uploads")) fs.mkdirSync("uploads");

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
      if (allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);



/* =========================
   🔹 SECURITY
========================= */
app.use(helmet());
app.use(hpp());

app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
}));

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
});

app.use("/api/auth/login", loginLimiter);
app.use("/api/admin/auth/login", loginLimiter);
app.use("/api/vendor/login", loginLimiter);




/* =========================
   🔹 GLOBAL MIDDLEWARES
========================= */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

/* =========================
   🔹 SESSION STORE (MONGODB)
========================= */
const sessionStore = MongoStore.default.create({
  mongoUrl: process.env.MONGODB_URL,
  collectionName: "sessions",
  ttl: 24 * 60 * 60, // 1 day
});

app.use(
  session({
    name: "messato.sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: sessionStore,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
    },
  })
);

app.use((req, res, next) => {
  req.io = io;
  next();
});

/* =========================
   🔹 ROUTES
========================= */

// Public
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/vendor", require("./routes/vendorRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/profile", require("./routes/profileRoutes"));
app.use("/api/user", require("./routes/userRoutes"));
app.use("/api/payment", require("./routes/paymentRoutes"));
app.use("/api/location", require("./routes/locationRoutes"));
app.use("/api/subscriptions", require("./routes/subscriptionRoutes"));
app.use("/api/menu", require("./routes/menuRoutes"));
app.use("/api", require("./routes/uploadRoutes"));
app.use("/api", require("./routes/otpRoutes"));
app.use("/api/notifications", require("./routes/notificationRoutes"));
app.use("/api/map", require("./routes/mapRoutes"));

// Admin
// app.use("/api/admin/auth", require("./routes/adminAuth.routes"));
app.use("/api/admin/auth", require("./routes/adminAuth"));
app.use("/api/admin/dashboard", require("./routes/adminDashboard"));
app.use("/api/admin/users", require("./routes/adminUsers"));
app.use("/api/admin/vendors", require("./routes/adminVendors"));
app.use("/api/admin/orders", require("./routes/adminOrders"));
app.use("/api/admin/charts", require("./routes/adminCharts"));
app.use("/api/admin/notifications", require("./routes/adminNotifications"));
app.use("/api/admin/audit", require("./routes/adminAudit"));
app.use("/api/admin/bills", require("./routes/billRoutes"));
app.use("/api/admin/earnings", adminEarnings);


// Static
app.use("/uploads", express.static("uploads"));
app.use("/bills", express.static("bills"));

/* =========================
   🔹 ROOT
========================= */
app.get("/", (req, res) => {
  res.send("🚀 Messato Backend API is running");
});

/* =========================
   🔹 DB HEALTH
========================= */
app.get("/api/health/db", async (req, res) => {
  try {
    const mongoStatus = mongoose.connection.readyState === 1 ? "CONNECTED" : "DOWN";
    res.json({ status: "OK", mongodb: mongoStatus });
  } catch (err) {
    res.status(500).json({ status: "FAIL", mongodb: "DOWN" });
  }
});

/* =========================
   🔹 SOCKET.IO
========================= */
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
  },
  transports: ["websocket", "polling"],
});

require("./socket")(io);

io.on("connection", (socket) => {
  console.log("🟢 Socket connected:", socket.id);

  socket.on("join", (userId) => {
    socket.join(`user_${userId}`);
  });

  socket.on("disconnect", () => {
    console.log("🔴 Socket disconnected:", socket.id);
  });
});

module.exports.io = io;




/* =========================
   🔹 START SERVER
========================= */
const PORT = process.env.PORT || 5000;

server.listen(PORT, async () => {
  console.log(`🚀 Server + Socket.IO running on port ${PORT}`);

  // Connect MongoDB
  await db.connectDB();
});