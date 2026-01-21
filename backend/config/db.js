
const mysql = require("mysql2");
const dotenv = require("dotenv");

dotenv.config();

const DATABASE_URL = process.env.MYSQL_SERVICE_URL;

console.log("✅ Using MySQL service URL");

const db = mysql.createPool({
  uri: DATABASE_URL,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Optional test
db.getConnection((err, connection) => {
  if (err) {
    console.error("❌ MySQL pool connection failed:", err.message);
  } else {
    console.log("✅ MySQL pool connected");
    connection.release();
  }
});

// USERS TABLE
db.query(`
  CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    user_number VARCHAR(50) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`);

// VENDORS TABLE (FIXED TO MATCH CONTROLLER)
db.query(`
  CREATE TABLE IF NOT EXISTS vendors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    shop_name VARCHAR(150) NOT NULL,
    owner_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL,
    location VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`);



module.exports = db;