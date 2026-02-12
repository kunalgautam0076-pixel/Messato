// const mysql = require("mysql2");

// const db = mysql.createPool({
//   uri: process.env.MYSQL_SERVICE_URL,
//   ssl: {
//     rejectUnauthorized: false
//   },

//   waitForConnections: true,
//   connectionLimit: 5,      // 🔥 kam rakho (Aiven friendly)
//   queueLimit: 0,
//   enableKeepAlive: true,  // 🔥 VERY IMPORTANT
//   keepAliveInitialDelay: 0
// });

// /* =========================
//    GLOBAL ERROR HANDLING
// ========================= */
// db.on("error", (err) => {
//   console.error("❌ MySQL Pool Error:", err.code);

//   if (err.code === "PROTOCOL_CONNECTION_LOST" || err.code === "ECONNRESET") {
//     console.log("🔁 MySQL connection reset — pool will reconnect automatically");
//   }
// });

// /* =========================
//    TEST CONNECTION (SAFE)
// ========================= */
// db.getConnection((err, conn) => {
//   if (err) {
//     console.error("❌ MySQL connection failed:", err.code);
//     return;
//   }
//   console.log("✅ MySQL connected");
//   conn.release();
// });

// module.exports = db;



const mysql = require("mysql2");

// const mysql = require("mysql2/promise");


if (!process.env.MYSQL_SERVICE_URL) {
  throw new Error("❌ MYSQL_SERVICE_URL missing in .env");
}

const db = mysql.createPool({
  uri: process.env.MYSQL_SERVICE_URL,
  ssl: {
    rejectUnauthorized: false
  },
  waitForConnections: true,
  connectionLimit: 5,
  queueLimit: 0,
   enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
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
