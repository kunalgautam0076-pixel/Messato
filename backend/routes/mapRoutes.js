const express = require("express");
const router = express.Router();
const mysql = require("mysql2/promise");
const { URL } = require("url");

// 🔥 Use native fetch (Node 18+)
const fetch = global.fetch;

/* =========================
   🔹 DB CONNECTION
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

/* =========================
   GET NEARBY TIFFIN VENDORS
========================= */
router.get("/nearby", async (req, res) => {
  try {
    const { lat, lng, radius = 1 = 5 } = req.query;

  if (!lat || !lng) {
    return res.status(400).json({ error: "lat and lng required" });
  }

    if (!lat || !lng) {
      return res.status(400).json({ message: "Lat & Lng required" });
    }

    const [rows] = await db.query(
      `
      SELECT *,
      (
        6371 * acos(
          cos(radians(?)) *
          cos(radians(latitude)) *
          cos(radians(longitude) - radians(?)) +
          sin(radians(?)) *
          sin(radians(latitude))
        )
      ) AS distance
      FROM vendors
      HAVING distance <= ?
      ORDER BY distance
      `,
      [lat, lng, lat, radius]
    );

    res.json({ services: rows });
  } catch (err) {
    console.error("Nearby vendors error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
