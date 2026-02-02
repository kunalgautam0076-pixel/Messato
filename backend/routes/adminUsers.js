const express = require("express");
const router = express.Router();
const db = require("../config/db");
const { verifyUser } = require("../middleware/authMiddleware");
const audit = require("../middleware/adminAuditMiddleware");
const auditLog = require("../middleware/auditLogger");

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
   GET USERS (SEARCH + PAGINATION)
   URL:
   /api/admin/users?page=1&limit=5&search=rahul
============================= */
router.get("/", (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;
  const search = req.query.search || "";
  const offset = (page - 1) * limit;

  const searchQuery = `%${search}%`;

  /* -------- USERS DATA -------- */
  const usersSql = `
    SELECT 
      u.id,
      u.name,
      u.email,
      u.user_number,
      u.status,
      u.block_reason,
      u.location,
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
      OR u.location LIKE ?

    GROUP BY u.id
    ORDER BY u.id DESC
    LIMIT ? OFFSET ?
  `;

  /* -------- TOTAL COUNT -------- */
  const countSql = `
    SELECT COUNT(*) AS total
    FROM users
    WHERE 
      name LIKE ? 
      OR user_number LIKE ?
      OR location LIKE ?
  `;

  db.query(
    usersSql,
    [searchQuery, searchQuery, searchQuery, limit, offset],
    (err, users) => {
      if (err) {
        console.error("Users fetch error:", err);
        return res.status(500).json({ message: "DB error" });
      }

      db.query(
        countSql,
        [searchQuery, searchQuery, searchQuery],
        (err, countResult) => {
          if (err) {
            console.error("Count error:", err);
            return res.status(500).json({ message: "DB error" });
          }

          res.json({
            users,
            total: countResult[0].total,
          });
        }
      );
    }
  );
});

/* =============================
   BLOCK / UNBLOCK USER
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


/* =============================
   GET USERS FOR SUBSCRIPTION DROPDOWN
============================= */
router.get("/list/simple", (req, res) => {
  db.query(
    `SELECT id, name FROM users WHERE status='active' ORDER BY name`,
    (err, rows) => {
      if (err) {
        console.error("User dropdown error:", err);
        return res.status(500).json([]);
      }
      res.json(rows);
    }
  );
});


/* =========================
   GET USERS
========================= */
router.get(
  "/",
  verifyUser("admin"),
  audit("view_users"),
  (req, res) => {
    // your logic
  }
);

/* =========================
   DELETE USER
========================= */
router.delete(
  "/:id",
  verifyUser("admin"),
  audit("delete_user"),
  (req, res) => {
    // delete logic
  }
);

// kal ka

// router.put(
//   "/:id/status",
//   verifyUser("admin"),
//   auditLog({
//     entity: "user",
//     action: "update",
//     description: "User status updated",
//     getEntityId: (req) => req.params.id
//   }),
//   (req, res) => {
//     db.query(
//       "UPDATE users SET status=? WHERE id=?",
//       [req.body.status, req.params.id],
//       () => res.json({ success: true })
//     );
//   }
// );


router.put(
  "/:id/status",
  verifyUser("admin"),
  auditLog({
    entity: "user",
    action: "update",
    description: "User status updated",
    getEntityId: (req) => req.params.id
  }),
  (req, res) => {
    res.json({ success: true });
  }
);

module.exports = router;
