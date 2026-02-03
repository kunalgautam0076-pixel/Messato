const mysql = require("mysql2/promise");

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
  // connectTimeout: 30000,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

/* =========================
   TEST CONNECTION (ONCE)
========================= */
// db.getConnection((err, conn) => {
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
    console.error("❌ MySQL connection failed:", err.code);
    process.exit(1); // 🔥 stop server if DB fails
  }
})();

/* =========================
   POOL ERROR HANDLING
========================= */
db.on("error", (err) => {
  console.error("❌ MySQL Pool Error:", err.code);
});

module.exports = db;
