// const express = require("express");
// const router = express.Router();
// const db = require("../config/db");
// const adminAuth = require("../middleware/adminAuth");

// /* =========================
//    REVENUE CHART
// ========================= */
// router.get("/revenue", adminAuth, (req, res) => {
//   const { type } = req.query;
//   let sql = "";

//   // ✅ WEEKLY (Mon–Sun always)
//   if (type === "weekly") {
//     sql = `
//       SELECT d.ord, d.label, COALESCE(SUM(o.total_amount),0) AS value
//       FROM (
//         SELECT 1 ord,'Sunday' label UNION ALL
//         SELECT 2,'Monday' UNION ALL
//         SELECT 3,'Tuesday' UNION ALL
//         SELECT 4,'Wednesday' UNION ALL
//         SELECT 5,'Thursday' UNION ALL
//         SELECT 6,'Friday' UNION ALL
//         SELECT 7,'Saturday'
//       ) d
//       LEFT JOIN orders o
//         ON DAYOFWEEK(o.created_at)=d.ord
//         AND o.payment_status='paid'
//       GROUP BY d.ord, d.label
//       ORDER BY d.ord
//     `;
//   }

//   // ✅ MONTHLY (Jan–Dec always)
//   if (type === "monthly") {
//     sql = `
//       SELECT m.ord, m.label, COALESCE(SUM(o.total_amount),0) AS value
//       FROM (
//         SELECT 1 ord,'Jan' label UNION ALL
//         SELECT 2,'Feb' UNION ALL
//         SELECT 3,'Mar' UNION ALL
//         SELECT 4,'Apr' UNION ALL
//         SELECT 5,'May' UNION ALL
//         SELECT 6,'Jun' UNION ALL
//         SELECT 7,'Jul' UNION ALL
//         SELECT 8,'Aug' UNION ALL
//         SELECT 9,'Sep' UNION ALL
//         SELECT 10,'Oct' UNION ALL
//         SELECT 11,'Nov' UNION ALL
//         SELECT 12,'Dec'
//       ) m
//       LEFT JOIN orders o
//         ON MONTH(o.created_at)=m.ord
//         AND o.payment_status='paid'
//       GROUP BY m.ord, m.label
//       ORDER BY m.ord
//     `;
//   }

//   // ✅ DAILY (last 7 days)
//   if (type === "daily") {
//     sql = `
//       SELECT 
//         DATE(o.created_at) AS label,
//         SUM(o.total_amount) AS value
//       FROM orders o
//       WHERE o.payment_status='paid'
//         AND o.created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
//       GROUP BY DATE(o.created_at)
//       ORDER BY label
//     `;
//   }

//   db.promise().query(sql, (err, rows) => {
//     if (err) {
//       console.error("Chart revenue error:", err);
//       return res.status(500).json({ error: "DB error" });
//     }
//     res.json(rows);
//   });
// });

// /* =========================
//    ORDERS CHART (WEEKLY)
// ========================= */
// router.get("/orders", adminAuth, (req, res) => {
//   const sql = `
//     SELECT d.ord, d.label, COALESCE(COUNT(o.id),0) AS value
//     FROM (
//       SELECT 1 ord,'Sunday' label UNION ALL
//       SELECT 2,'Monday' UNION ALL
//       SELECT 3,'Tuesday' UNION ALL
//       SELECT 4,'Wednesday' UNION ALL
//       SELECT 5,'Thursday' UNION ALL
//       SELECT 6,'Friday' UNION ALL
//       SELECT 7,'Saturday'
//     ) d
//     LEFT JOIN orders o
//       ON DAYOFWEEK(o.created_at)=d.ord
//     GROUP BY d.ord, d.label
//     ORDER BY d.ord
//   `;

//   db.promise().query(sql, (err, rows) => {
//     if (err) {
//       console.error("Chart orders error:", err);
//       return res.status(500).json({ error: "DB error" });
//     }
//     res.json(rows);
//   });
// });

// module.exports = router;


const express = require("express");
const router = express.Router();
const db = require("../config/db");
const { verifyUser } = require("../middleware/authMiddleware");


/* =========================
   REVENUE CHART
========================= */
router.get("/revenue", verifyUser("admin"), async (req, res) => {
  const { type } = req.query;
  let sql = "";

  // ✅ WEEKLY (Mon–Sun always)
  if (type === "weekly") {
    sql = `
      SELECT d.ord, d.label, COALESCE(SUM(o.total_amount),0) AS value
      FROM (
        SELECT 1 ord,'Sunday' label UNION ALL
        SELECT 2,'Monday' UNION ALL
        SELECT 3,'Tuesday' UNION ALL
        SELECT 4,'Wednesday' UNION ALL
        SELECT 5,'Thursday' UNION ALL
        SELECT 6,'Friday' UNION ALL
        SELECT 7,'Saturday'
      ) d
      LEFT JOIN orders o
        ON DAYOFWEEK(o.created_at)=d.ord
        AND o.payment_status IN ('paid','Paid')
      GROUP BY d.ord, d.label
      ORDER BY d.ord
    `;
  }

  // ✅ MONTHLY (Jan–Dec always)
  if (type === "monthly") {
    sql = `
      SELECT m.ord, m.label, COALESCE(SUM(o.total_amount),0) AS value
      FROM (
        SELECT 1 ord,'Jan' label UNION ALL
        SELECT 2,'Feb' UNION ALL
        SELECT 3,'Mar' UNION ALL
        SELECT 4,'Apr' UNION ALL
        SELECT 5,'May' UNION ALL
        SELECT 6,'Jun' UNION ALL
        SELECT 7,'Jul' UNION ALL
        SELECT 8,'Aug' UNION ALL
        SELECT 9,'Sep' UNION ALL
        SELECT 10,'Oct' UNION ALL
        SELECT 11,'Nov' UNION ALL
        SELECT 12,'Dec'
      ) m
      LEFT JOIN orders o
        ON MONTH(o.created_at)=m.ord
        AND o.payment_status IN ('paid','Paid')
      GROUP BY m.ord, m.label
      ORDER BY m.ord
    `;
  }

  // ✅ DAILY (last 7 days)
  if (type === "daily") {
    sql = `
      SELECT 
        DATE(o.created_at) AS label,
        SUM(o.total_amount) AS value
      FROM orders o
      WHERE o.payment_status IN ('paid','Paid')
        AND o.created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
      GROUP BY DATE(o.created_at)
      ORDER BY label
    `;
  }

  try {
    const [rows] = await db.promise().query(sql);
    res.json(rows);
  } catch (err) {
    console.error("Chart revenue error:", err);
    return res.status(500).json({ error: "DB error" });
  }
});

/* =========================
   ORDERS CHART (WEEKLY)
========================= */
router.get("/orders",  verifyUser("admin"), async (req, res) => {
  const sql = `
    SELECT d.ord, d.label, COALESCE(COUNT(o.id),0) AS value
    FROM (
      SELECT 1 ord,'Sunday' label UNION ALL
      SELECT 2,'Monday' UNION ALL
      SELECT 3,'Tuesday' UNION ALL
      SELECT 4,'Wednesday' UNION ALL
      SELECT 5,'Thursday' UNION ALL
      SELECT 6,'Friday' UNION ALL
      SELECT 7,'Saturday'
    ) d
    LEFT JOIN orders o
      ON DAYOFWEEK(o.created_at)=d.ord
    GROUP BY d.ord, d.label
    ORDER BY d.ord
  `;

  try {
    const [rows] = await  db.promise().query(sql);
    res.json(rows);
  } catch (err) {
    console.error("Chart orders error:", err);
    return res.status(500).json({ error: "DB error" });
  }
});

module.exports = router;
