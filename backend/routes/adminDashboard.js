// const express = require("express");
// const router = express.Router();
// const db = require("../config/db");

// /* =============================
//    DASHBOARD STATS
// ============================= */
// router.get("/stats", (req, res) => {
//   const stats = {};

//   db.query("SELECT COUNT(*) AS total FROM users", (err, users) => {
//     if (err) return res.status(500).json({ message: "Users error" });
//     stats.users = users[0].total;

//     db.query("SELECT COUNT(*) AS total FROM vendors", (err, vendors) => {
//       if (err) return res.status(500).json({ message: "Vendors error" });
//       stats.vendors = vendors[0].total;

//       db.query("SELECT COUNT(*) AS total FROM orders", (err, orders) => {
//         if (err) return res.status(500).json({ message: "Orders error" });
//         stats.orders = orders[0].total;

//         db.query(
//           "SELECT COALESCE(SUM(total_amount),0) AS revenue FROM orders WHERE payment_status='paid'",
//           (err, revenue) => {
//             if (err) return res.status(500).json({ message: "Revenue error" });
//             stats.revenue = revenue[0].revenue;

//             res.json(stats);
//           }
//         );
//       });
//     });
//   });
// });

// /* =============================
//    MONTHLY REVENUE (CHART)
//    ✔ only_full_group_by SAFE
// ============================= */
// router.get("/revenue/monthly", (req, res) => {
//   const sql = `
//     SELECT 
//       YEAR(created_at) AS yr,
//       MONTH(created_at) AS ord,
//       DATE_FORMAT(created_at, '%b') AS label,
//       SUM(total_amount) AS value
//     FROM orders
//     WHERE payment_status = 'paid'
//     GROUP BY 
//       YEAR(created_at),
//       MONTH(created_at),
//       DATE_FORMAT(created_at, '%b')
//     ORDER BY yr, ord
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
router.get("/stats", verifyUser("admin"), (req, res) => {
  const stats = {};

  db.query("SELECT COUNT(*) AS total FROM users", (err, users) => {
    if (err) {
      console.error("❌ Users count error:", err);
      return res.status(500).json({ message: "Users error" });
    }

    stats.users = users[0].total;

    db.query("SELECT COUNT(*) AS total FROM vendors", (err, vendors) => {
      if (err) {
        console.error("❌ Vendors count error:", err);
        return res.status(500).json({ message: "Vendors error" });
      }

      stats.vendors = vendors[0].total;

      db.query("SELECT COUNT(*) AS total FROM orders", (err, orders) => {
        if (err) {
          console.error("❌ Orders count error:", err);
          return res.status(500).json({ message: "Orders error" });
        }

        stats.orders = orders[0].total;

        db.query(
          `
          SELECT COALESCE(SUM(total_amount), 0) AS revenue
          FROM orders
          WHERE payment_status = 'paid'
          `,
          (err, revenue) => {
            if (err) {
              console.error("❌ Revenue error:", err);
              return res.status(500).json({ message: "Revenue error" });
            }

            stats.revenue = revenue[0].revenue;

            res.json(stats);
          }
        );
      });
    });
  });
});

/* =============================
   📈 MONTHLY REVENUE (CHART)
   ✔ only_full_group_by SAFE
   🔐 Admin only
============================= */
router.get(
  "/revenue/monthly",
  verifyUser("admin"),
  (req, res) => {
    const sql = `
      SELECT 
        YEAR(created_at) AS year,
        MONTH(created_at) AS month,
        DATE_FORMAT(created_at, '%b') AS label,
        SUM(total_amount) AS value
      FROM orders
      WHERE payment_status = 'paid'
      GROUP BY 
        YEAR(created_at),
        MONTH(created_at),
        DATE_FORMAT(created_at, '%b')
      ORDER BY year, month
    `;

    db.query(sql, (err, rows) => {
      if (err) {
        console.error("❌ Monthly revenue error:", err);
        return res.status(500).json({ message: "DB error" });
      }

      res.json(rows);
    });
  }
);

module.exports = router;
