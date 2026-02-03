// const express = require("express");
// const router = express.Router();
// const db = require("../config/db");
// const { verifyUser } = require("../middleware/authMiddleware");

// /* =============================
//    📊 DASHBOARD STATS (ADMIN)
//    🔐 Protected Route
// ============================= */
// router.get("/stats", verifyUser("admin"), (req, res) => {
//   const stats = {};

//   // 🔍 DEBUG (will run ONLY if token is valid)
//   console.log("✅ Admin authenticated:", req.user);

//   db.query("SELECT COUNT(*) AS total FROM users", (err, users) => {
//     if (err) {
//       console.error("❌ Users count error:", err);
//       return res.status(500).json({ message: "Users error" });
//     }

//     stats.users = users[0]?.total || 0;

//     db.query("SELECT COUNT(*) AS total FROM vendors", (err, vendors) => {
//       if (err) {
//         console.error("❌ Vendors count error:", err);
//         return res.status(500).json({ message: "Vendors error" });
//       }

//       stats.vendors = vendors[0]?.total || 0;

//       // 🔥 COUNT ONLY PAID ORDERS
//       db.query(
//         "SELECT COUNT(*) AS total FROM orders WHERE payment_status IN ('Paid','paid')",
//         (err, orders) => {
//           if (err) {
//             console.error("❌ Orders count error:", err);
//             return res.status(500).json({ message: "Orders error" });
//           }

//           stats.orders = orders[0]?.total || 0;

//           // 🔥 REVENUE (CASE SAFE)
//           db.query(
//             `
//             SELECT COALESCE(SUM(total_amount), 0) AS revenue
//             FROM orders
//             WHERE payment_status IN ('Paid', 'paid')
//             `,
//             (err, revenue) => {
//               if (err) {
//                 console.error("❌ Revenue error:", err);
//                 return res.status(500).json({ message: "Revenue error" });
//               }

//               stats.revenue = revenue[0]?.revenue || 0;
//               return res.json(stats);
//             }
//           );
//         }
//       );
//     });
//   });
// });

// /* =============================
//    📈 MONTHLY REVENUE (CHART)
//    🔐 Admin only
// ============================= */
// router.get("/revenue/monthly", verifyUser("admin"), (req, res) => {
//   const sql = `
//     SELECT 
//       YEAR(created_at) AS year,
//       MONTH(created_at) AS month,
//       DATE_FORMAT(created_at, '%b') AS label,
//       SUM(total_amount) AS value
//     FROM orders
//     WHERE payment_status IN ('Paid', 'paid')
//     GROUP BY 
//       YEAR(created_at),
//       MONTH(created_at),
//       DATE_FORMAT(created_at, '%b')
//     ORDER BY year, month
//   `;

//   db.query(sql, (err, rows) => {
//     if (err) {
//       console.error("❌ Monthly revenue error:", err);
//       return res.status(500).json({ message: "DB error" });
//     }

//     res.json(rows);
//   });
// });

// module.exports = router;


const express = require("express");
const router = express.Router();
const db = require("../config/db");
const { verifyUser } = require("../middleware/authMiddleware");

/* =============================
   📊 DASHBOARD STATS (ADMIN)
   🔐 Protected Route
============================= */
router.get("/stats", verifyUser("admin"), async (req, res) => {
  const stats = {};

  // 🔍 DEBUG (will run ONLY if token is valid)
  console.log("✅ Admin authenticated:", req.user);

  try {
    const [[users]] = await db.query(
      "SELECT COUNT(*) AS total FROM users"
    );
    stats.users = users?.total || 0;

    const [[vendors]] = await db.query(
      "SELECT COUNT(*) AS total FROM vendors"
    );
    stats.vendors = vendors?.total || 0;

    const [[orders]] = await db.query(
      "SELECT COUNT(*) AS total FROM orders WHERE payment_status IN ('Paid','paid')"
    );
    stats.orders = orders?.total || 0;

    const [[revenue]] = await db.query(
      `
      SELECT COALESCE(SUM(total_amount), 0) AS revenue
      FROM orders
      WHERE payment_status IN ('Paid', 'paid')
      `
    );
    stats.revenue = revenue?.revenue || 0;

    return res.json(stats);
  } catch (err) {
    console.error("❌ Admin dashboard error:", err);
    return res.status(500).json({ message: "Dashboard error" });
  }
});

/* =============================
   📈 MONTHLY REVENUE (CHART)
   🔐 Admin only
============================= */
router.get("/revenue/monthly", verifyUser("admin"), async (req, res) => {
  const sql = `
    SELECT 
      YEAR(created_at) AS year,
      MONTH(created_at) AS month,
      DATE_FORMAT(created_at, '%b') AS label,
      SUM(total_amount) AS value
    FROM orders
    WHERE payment_status IN ('Paid', 'paid')
    GROUP BY 
      YEAR(created_at),
      MONTH(created_at),
      DATE_FORMAT(created_at, '%b')
    ORDER BY year, month
  `;

  try {
    const [rows] = await db.query(sql);
    res.json(rows);
  } catch (err) {
    console.error("❌ Monthly revenue error:", err);
    return res.status(500).json({ message: "DB error" });
  }
});

module.exports = router;
