const mysql = require("mysql2");

if (!process.env.MYSQL_SERVICE_URL) {
  throw new Error("❌ MYSQL_SERVICE_URL missing in .env");
}

const db = mysql.createPool({
  uri: process.env.MYSQL_SERVICE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
  waitForConnections: true,
  connectionLimit: 5,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
});

/* =========================
   TEST CONNECTION (ONCE)
========================= */
db.getConnection((err, conn) => {
  if (err) {
    console.error("❌ MySQL connection failed:", err.code);
    return;
  }
  console.log("✅ MySQL connected to Aiven");
  conn.release();
});

/* =========================
   POOL ERROR HANDLING
========================= */
db.on("error", (err) => {
  console.error("❌ MySQL Pool Error:", err.code);
});

module.exports = db;
