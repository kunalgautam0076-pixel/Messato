const express = require("express");
const router = express.Router();
const db = require("../config/db");
const { verifyUser } = require("../middleware/authMiddleware");

/* =====================================================
   🔥 GLOBAL DEBUG (ADD ONLY – helps trace 401 issues)
===================================================== */


/* =============================
   📊 DASHBOARD STATS (ADMIN)
   🔐 Protected Route
============================= */
router.get("/stats", verifyUser("admin"), async (req, res) => {
  const stats = {};

  // 🔍 DEBUG (will run ONLY if token is valid)
  console.log("✅ Admin authenticated:", req.user);

  try {
    const [[users]] = await db.promise().query(
  "SELECT COUNT(*) AS total FROM users"
);

    stats.users = users?.total || 0;

    const [[vendors]] = await db.promise().query(
      "SELECT COUNT(*) AS total FROM vendors"
    );
    stats.vendors = vendors?.total || 0;

    const [[orders]] = await db.promise().query(
      "SELECT COUNT(*) AS total FROM orders WHERE payment_status IN ('Paid','paid')"
    );
    stats.orders = orders?.total || 0;

    const [[revenue]] = await db.promise().query(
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
router.get("/stats", verifyUser("admin"), async (req, res) => {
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
    const [rows] = await db.promise().query(sql);
    res.json(rows);
  } catch (err) {
    console.error("❌ Monthly revenue error:", err);
    return res.status(500).json({ message: "DB error" });
  }
});

module.exports = router;
