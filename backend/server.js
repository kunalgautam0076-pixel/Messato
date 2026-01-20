// import orderRoutes from "./routes/orderRoutes.js";
const express = require("express");
const cors = require("cors");
const session = require("express-session");
const cookieParser = require("cookie-parser");
const MySQLStore = require("express-mysql-session")(session);
const dotenv = require("dotenv");

const { URL } = require("url");

dotenv.config();

console.log("ENV CHECK → MYSQL_SERVICE_URL =", process.env.MYSQL_SERVICE_URL);

if (!process.env.MYSQL_SERVICE_URL) {
  throw new Error("❌ MYSQL_SERVICE_URL is not loaded");
}

const app = express();

/* =========================
   🔹 CORS & BODY
========================= */
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

/* =========================
   🔹 PARSE MYSQL SERVICE URL (CRITICAL FIX)
========================= */
const dbUrl = new URL(process.env.MYSQL_SERVICE_URL);

const sessionDbConfig = {
  host: dbUrl.hostname,
  port: dbUrl.port,
  user: dbUrl.username,
  password: dbUrl.password,
  database: dbUrl.pathname.replace("/", ""),
  ssl: {
    rejectUnauthorized: false
  }
};

console.log("✅ SESSION DB CONFIG:", {
  host: sessionDbConfig.host,
  user: sessionDbConfig.user,
  database: sessionDbConfig.database
});


const sessionStore = new MySQLStore(
  {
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
  }
);

sessionStore
  .onReady()
  .then(() => console.log("✅ MySQL session store connected & table ready"))
  .catch((err) => console.error("❌ Session store error:", err));

app.use(
  session({
    name: "messato_sid",
    secret: process.env.SESSION_SECRET || "fallback_secret",
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 24,
    },
  })
);

const authRoutes = require("./routes/authRoutes");
const vendorRoutes = require("./routes/vendorRoutes");
const adminAuthRoutes = require("./routes/adminAuth");
const adminDashboardRoutes = require("./routes/adminDashboard");
const adminUsersRoutes = require("./routes/adminUsers");
const profileRoutes = require("./routes/profileRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const otpRoutes = require("./routes/otpRoutes");
const orderRoutes = require("./routes/orderRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/vendor", vendorRoutes);
app.use("/api/admin", adminAuthRoutes);
app.use("/api/admin", adminDashboardRoutes);
app.use("/api/admin", adminUsersRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api", uploadRoutes);
app.use("/api", otpRoutes);
app.use("/api/orders", orderRoutes);

/* =========================
   🔹 SERVER
========================= */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
