const mysql = require("mysql2/promise");
const dotenv = require("dotenv");

dotenv.config();

/* =========================
   🔹 ENV CHECK
========================= */
if (!process.env.MYSQL_SERVICE_URL) {
  throw new Error("❌ MYSQL_SERVICE_URL not found in .env");
}

console.log("✅ Using MySQL service URL");

/* =========================
   🔹 DB CONNECTION (POOL)
========================= */
const db = mysql.createPool({
  uri: process.env.MYSQL_SERVICE_URL,
  ssl: {
    rejectUnauthorized: false
  },
  waitForConnections: true,
  connectionLimit: 10,
  // connectTimeout: 30000,
  queueLimit: 0,
   enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
});

/* =========================
   🔹 TEST CONNECTION
========================= */
// db.getConnection((err, connection) => {
//   if (err) {
//     console.error("❌ MySQL pool failed:", err);
//     return;
//   }

//   console.log("✅ MySQL pool connected");
//   connection.release(); // ✅ FIXED
// });
(async () => {
  try {
    const connection = await db.getConnection();
    console.log("✅ MySQL pool connected");
    connection.release();
  } catch (err) {
    console.error("❌ MySQL pool failed:", err);
    process.exit(1); // 🔥 stop server if DB fails
  }
})();

/* =========================
   🔹 USERS TABLE
========================= */
db.query(`
  CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('user','admin') DEFAULT 'user',
    user_number VARCHAR(50) NOT NULL UNIQUE,
    status ENUM('active','blocked') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`);

/* =========================
   🔹 VENDORS TABLE
========================= */
db.query(`
  CREATE TABLE IF NOT EXISTS vendors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    shop_name VARCHAR(150) NOT NULL,
    owner_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL,
    location VARCHAR(255) NOT NULL,
    description TEXT NULL,
    password VARCHAR(255) NOT NULL,
    status ENUM('pending','approved','rejected') DEFAULT 'pending',
    reject_reason VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`);

/* =========================
   🔹 ADMINS TABLE
========================= */
db.query(`
  CREATE TABLE IF NOT EXISTS admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    status ENUM('pending','approved','rejected') DEFAULT 'pending',
    reject_reason VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`);

/* =========================
   🔹 ORDERS TABLE
========================= */
db.query(`
  CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    vendor_id INT,
    total_amount DECIMAL(10,2) DEFAULT 0,
    payment_status ENUM('paid','failed','pending') DEFAULT 'pending',
    status ENUM('pending','accepted','delivered','cancelled') DEFAULT 'pending',
    cancel_reason VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_created_at (created_at),
    INDEX idx_payment_status (payment_status),
    INDEX idx_status (status)
  )
`);

module.exports = db;
