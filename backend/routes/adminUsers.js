const express = require("express");
const router = express.Router();
const db = require("../config/db");

/* =============================
   GET USER STATS
============================= */
router.get("/stats", (req, res) => {
  const sql = `
    SELECT
      COUNT(*) AS total,
      SUM(status='active') AS active,
      SUM(status='blocked') AS blocked,
      SUM(created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)) AS newWeek
    FROM users
  `;

  db.query(sql, (err, rows) => {
    if (err) {
      console.error("Stats error:", err);
      return res.status(500).json({ message: "DB error" });
    }
    res.json(rows[0]);
  });
});

/* =============================
   GET ALL USERS
============================= */
router.get("/", (req, res) => {
  const sql = `
    SELECT 
      u.id,
      u.name,
      u.email,
      u.user_number,
      u.status,
      u.block_reason,
      u.location,
      u.created_at,

      COUNT(DISTINCT o.id) AS orders_count,
      COUNT(DISTINCT s.id) AS subscriptions_count

    FROM users u
    LEFT JOIN orders o ON o.user_id = u.id
    LEFT JOIN subscriptions s 
      ON s.user_id = u.id AND s.status='active'

    GROUP BY u.id
    ORDER BY u.id DESC
  `;

  db.query(sql, (err, rows) => {
    if (err) {
      console.error("Users fetch error:", err);
      return res.status(500).json({ message: "DB error" });
    }
    res.json(rows);
  });
});

/* =============================
   BLOCK / UNBLOCK USER (WITH REASON)
============================= */
router.put("/:id/status", (req, res) => {
  const { status, reason } = req.body;

  const sql =
    status === "blocked"
      ? "UPDATE users SET status=?, block_reason=? WHERE id=?"
      : "UPDATE users SET status=?, block_reason=NULL WHERE id=?";

  const params =
    status === "blocked"
      ? [status, reason, req.params.id]
      : [status, req.params.id];

  db.query(sql, params, (err) => {
    if (err) {
      console.error("Status update error:", err);
      return res.status(500).json({ message: "DB error" });
    }
    res.json({ message: "User status updated" });
  });
});

module.exports = router;
