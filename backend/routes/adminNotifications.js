const express = require("express");
const router = express.Router();
const db = require("../config/db");
const adminAuth = require("../middleware/adminAuth");

/* =========================
   GET ALL NOTIFICATIONS
========================= */
router.get("/", adminAuth, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM admin_notifications ORDER BY created_at DESC LIMIT 20"
    );
    res.json(rows);
  } catch (err) {
    console.error("Notification fetch error:", err);
    return res.status(500).json({ error: "DB error" });
  }
});

/* =========================
   UNREAD COUNT
========================= */
router.get("/count", adminAuth, async (req, res) => {
  try {
    const [[row]] = await db.query(
      "SELECT COUNT(*) AS count FROM admin_notifications WHERE is_read = 0"
    );
    res.json(row);
  } catch (err) {
    console.error("Notification count error:", err);
    return res.status(500).json({ error: "DB error" });
  }
});

/* =========================
   MARK AS READ
========================= */
router.put("/:id/read", adminAuth, async (req, res) => {
  try {
    await db.query(
      "UPDATE admin_notifications SET is_read = 1 WHERE id = ?",
      [req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    console.error("Notification read error:", err);
    return res.status(500).json({ error: "DB error" });
  }
});

module.exports = router;
