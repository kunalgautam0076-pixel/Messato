// const express = require("express");
// const cors = require("cors");
// const dotenv = require("dotenv");

// dotenv.config();

// const app = express();

// /* =======================
//    🔹 Global Middlewares
// ======================= */
// app.use(cors());
// app.use(express.json());

// /* =======================
//    🔹 Existing Routes
// ======================= */
// const authRoutes = require("./routes/authRoutes");
// const vendorRoutes = require("./routes/vendorRoutes");
// const adminAuthRoutes = require("./routes/adminAuth");
// const adminDashboardRoutes = require("./routes/adminDashboard");
// const adminUsersRoutes = require("./routes/adminUsers");
// const profileRoutes = require("./routes/profileRoutes");
// const uploadRoutes = require("./routes/uploadRoutes");
// const otpRoutes = require("./routes/otpRoutes");
// const adminChartsRoutes = require("./routes/adminCharts");

// /* =======================
//    🔹 NEW ADMIN DATA ROUTES
//    (Dashboard / Users / Vendors / Orders)
// ======================= */
// const adminVendorsRoutes = require("./routes/adminVendors");
// const adminOrdersRoutes = require("./routes/adminOrders");


// /* =======================
//    🔹 Routes Mapping
// ======================= */

// // Auth
// app.use("/api/auth", authRoutes);
// app.use("/api/vendor", vendorRoutes);

// // Admin Auth & Dashboard
// app.use("/api/admin", adminAuthRoutes);
// app.use("/api/admin", adminDashboardRoutes);

// // Admin Data Management
// app.use("/api/admin/users", adminUsersRoutes);
// app.use("/api/admin/vendors", adminVendorsRoutes);
// app.use("/api/admin/orders", adminOrdersRoutes);

// // Profile / Upload / OTP
// app.use("/api/profile", profileRoutes);
// app.use("/api", uploadRoutes);
// app.use("/api", otpRoutes);
// app.use("/api/admin/charts", adminChartsRoutes);

// /* =======================
//    🔹 Health Check (Optional but Professional)
// ======================= */
// app.get("/", (req, res) => {
//   res.send("🚀 Messato Backend API is running");
// });

// /* =======================
//    🔹 Server Start
// ======================= */
// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => {
//   console.log(`🚀 Server running on port ${PORT}`);
// });
// module.exports = app;
// const mysql = require("mysql2");


const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const adminNotifications =
  require("./routes/adminNotifications");




dotenv.config();

const app = express();

/* =======================
   🔹 Middlewares
======================= */
app.use(cors());
app.use(express.json());

/* =======================
   🔹 Routes
======================= */
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/vendor", require("./routes/vendorRoutes"));

app.use("/api/admin/dashboard", require("./routes/adminDashboard"));
app.use("/api/admin/users", require("./routes/adminUsers"));
app.use("/api/admin/vendors", require("./routes/adminVendors"));
app.use("/api/admin/orders", require("./routes/adminOrders"));
app.use("/api/admin/charts", require("./routes/adminCharts"));

app.use("/api/profile", require("./routes/profileRoutes"));
app.use("/api", require("./routes/uploadRoutes"));
app.use("/api", require("./routes/otpRoutes"));
app.use("/api/admin/auth", require("./routes/adminAuth"));
app.use("/api/admin", require("./routes/adminAuth"));
app.use("/api/admin/notifications", adminNotifications);



/* =======================
   🔹 Health Check
======================= */
app.get("/", (req, res) => {
  res.send("🚀 Messato Backend API is running");
});

/* =======================
   🔹 Server
======================= */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});



module.exports = app;
