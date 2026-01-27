const express = require("express");
const router = express.Router();
const db = require("../config/db");
const adminAuth = require("../middleware/adminAuth");

/* =========================
   GET ALL NOTIFICATIONS
========================= */
router.get("/", adminAuth, (req, res) => {
  db.query(
    "SELECT * FROM admin_notifications ORDER BY created_at DESC LIMIT 20",
    (err, rows) => {
      if (err) {
        console.error("Notification fetch error:", err);
        return res.status(500).json({ error: "DB error" });
      }
      res.json(rows);
    }
  );
});

/* =========================
   UNREAD COUNT
========================= */
router.get("/count", adminAuth, (req, res) => {
  db.query(
    "SELECT COUNT(*) AS count FROM admin_notifications WHERE is_read = 0",
    (err, rows) => {
      if (err) return res.status(500).json({ error: "DB error" });
      res.json(rows[0]);
    }
  );
});

/* =========================
   MARK AS READ
========================= */
router.put("/:id/read", adminAuth, (req, res) => {
  db.query(
    "UPDATE admin_notifications SET is_read = 1 WHERE id = ?",
    [req.params.id],
    () => res.json({ success: true })
  );
});

module.exports = router;
