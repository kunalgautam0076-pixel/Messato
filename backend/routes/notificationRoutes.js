const express = require("express");
const router = express.Router();
const mysql = require("mysql2/promise");
const { URL } = require("url");
require("dotenv").config();

const verifyToken = require("../middleware/verifytoken");

/* =========================
   DB SETUP
========================= */
const dbUrl = new URL(process.env.MYSQL_SERVICE_URL);

const db = mysql.createPool({
  host: dbUrl.hostname,
  port: dbUrl.port,
  user: dbUrl.username,
  password: dbUrl.password,
  database: dbUrl.pathname.replace("/", ""),
  ssl: { rejectUnauthorized: false },
});

router.get("/", verifyToken, async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.json([]);
    }

    const userId = req.user.id;

    const [rows] = await db.promise().query(
      `
      SELECT 
        id,
        order_id,
        message,
        IFNULL(is_read, 0) AS is_read,
        IFNULL(created_at, NOW()) AS created_at
      FROM user_notifications
      WHERE user_id = ?
      ORDER BY created_at DESC
      `,
      [userId]
    );

    res.json(Array.isArray(rows) ? rows : []);
  } catch (err) {
    console.error("❌ Notification fetch error:", err);
    res.json([]);
  }
});
router.put("/:id/read", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    await db.promise().query(
      `
      UPDATE user_notifications
      SET is_read = 1
      WHERE id = ? AND user_id = ?
      `,
      [id, userId]
    );

    res.json({ success: true });
  } catch (err) {
    console.error("❌ Mark read error:", err);
    res.status(500).json({ success: false });
  }
});


module.exports = router;
