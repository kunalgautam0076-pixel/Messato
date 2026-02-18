const express = require("express");
const router = express.Router();
const db = require("../config/db");
const { verifyUser } = require("../middleware/authMiddleware");
const audit = require("../middleware/adminAuditMiddleware");
const auditLog = require("../middleware/auditLogger");

/* =============================
   GET USER STATS
============================= */
router.get(
  "/stats",
  verifyUser("admin"),
  audit("user", "view_user_stats"),
  async (req, res) => {
    const sql = `
      SELECT
        COUNT(*) AS total,
        SUM(status='active') AS active,
        SUM(status='blocked') AS blocked,
        SUM(created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)) AS newWeek
      FROM users
    `;

    try {
      const [rows] = await db.query(sql);
      res.json(rows[0]);
    } catch (err) {
      console.error("Stats error:", err);
      res.status(500).json({ message: "DB error" });
    }
  }
);

/* =============================
   GET USERS (SEARCH + PAGINATION)
============================= */
router.get(
  "/",
  verifyUser("admin"),
  audit("user", "view_users"),
  async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const search = req.query.search || "";
    const offset = (page - 1) * limit;
    const searchQuery = `%${search}%`;

    const usersSql = `
      SELECT 
        u.id,
        u.name,
        u.email,
        u.user_number,
        u.status,
        u.block_reason,
        u.created_at,
        COUNT(DISTINCT o.id) AS orders,
        COUNT(DISTINCT s.id) AS subscriptions
      FROM users u
      LEFT JOIN orders o ON o.user_id = u.id
      LEFT JOIN subscriptions s 
        ON s.user_id = u.id AND s.status='active'
      WHERE 
        u.name LIKE ?
        OR u.user_number LIKE ?
      GROUP BY u.id
      ORDER BY u.id DESC
      LIMIT ? OFFSET ?
    `;

    const countSql = `
      SELECT COUNT(*) AS total
      FROM users
      WHERE 
        name LIKE ?
        OR user_number LIKE ?
    `;

    try {
      const [users] = await db.query(usersSql, [
        searchQuery,
        searchQuery,
        limit,
        offset,
      ]);

      const [countResult] = await db.query(countSql, [
        searchQuery,
        searchQuery,
      ]);

      res.json({
        users,
        total: countResult[0].total,
      });

    } catch (err) {
      console.error("Users fetch error:", err);
      res.status(500).json({ message: "DB error" });
    }
  }
);

/* =============================
   BLOCK / UNBLOCK USER
============================= */
router.put(
  "/:id/status",
  verifyUser("admin"),
  auditLog({
    entity: "user",
    action: "update",
    description: "User status updated",
    getEntityId: (req) => req.params.id,
  }),
  async (req, res) => {
    const { status, reason } = req.body;

    const sql =
      status === "blocked"
        ? "UPDATE users SET status=?, block_reason=? WHERE id=?"
        : "UPDATE users SET status=?, block_reason=NULL WHERE id=?";

    const params =
      status === "blocked"
        ? [status, reason, req.params.id]
        : [status, req.params.id];

    try {
      await db.query(sql, params);
      res.json({ message: "User status updated" });
    } catch (err) {
      console.error("Status update error:", err);
      res.status(500).json({ message: "DB error" });
    }
  }
);

/* =============================
   USERS DROPDOWN
============================= */
router.get(
  "/list/simple",
  verifyUser("admin"),
  async (req, res) => {
    try {
      const [rows] = await db.query(
        `SELECT id, name FROM users WHERE status='active' ORDER BY name`
      );
      res.json(rows);
    } catch (err) {
      console.error("User dropdown error:", err);
      res.status(500).json([]);
    }
  }
);

/* =========================
   DELETE USER
========================= */
router.delete(
  "/:id",
  verifyUser("admin"),
  auditLog({
    entity: "user",
    action: "delete",
    description: "User deleted",
    getEntityId: (req) => req.params.id,
  }),
  async (req, res) => {
    try {
      await db.query("DELETE FROM users WHERE id=?", [req.params.id]);
      res.json({ success: true });
    } catch (err) {
      console.error("Delete error:", err);
      res.status(500).json({ message: "DB error" });
    }
  }
);

module.exports = router;
