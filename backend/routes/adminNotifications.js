const express = require("express");
const router = express.Router();
const db = require("../config/db");
const { verifyUser } = require("../middleware/authMiddleware");

/* =========================
   GET ALL NOTIFICATIONS
========================= */
router.get("/", verifyUser("admin"), async (req, res) => {
  try {
    const [rows] = await db.promise().query(
      "SELECT * FROM admin_notifications ORDER BY created_at DESC LIMIT 20"
    );
    res.json(rows);
  } catch (err) {
    console.error("Notification fetch error:", err);
    res.status(500).json({ error: "DB error" });
  }
});

/* =========================
   UNREAD COUNT
========================= */
router.get("/count", verifyUser("admin"), async (req, res) => {
  try {
    const [[row]] = await db.promise().query(
      "SELECT COUNT(*) AS count FROM admin_notifications WHERE is_read = 0"
    );
    res.json({ count: row.count });
  } catch (err) {
    console.error("NOTIFICATION COUNT ERROR:", err.message);
    res.status(500).json({ message: "Notification count failed" });
  }
});

/* =========================
   MARK AS READ
========================= */
router.put("/:id/read", verifyUser("admin"), async (req, res) => {
  try {
    await db.promise().query(
      "UPDATE admin_notifications SET is_read = 1 WHERE id = ?",
      [req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    console.error("Notification read error:", err);
    res.status(500).json({ error: "DB error" });
  }
});

module.exports = router;
