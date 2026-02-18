const express = require("express");
const router = express.Router();
const mysql = require("mysql2/promise");
const { URL } = require("url");
const axios = require("axios");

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
    let { lat, lng, radius = 5 } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ message: "Lat & Lng required" });
    }

    // ✅ convert to numbers
    lat = Number(lat);
    lng = Number(lng);
    const r = Number(radius);

    if (isNaN(lat) || isNaN(lng)) {
      return res.status(400).json({ message: "Invalid coordinates" });
    }

    const [rows] = await db.query(
      `
      SELECT
        vendor_id,
        shop_name,
        rating,
        latitude,
        longitude,

        (
          6371 * ACOS(
            LEAST(1,
              COS(RADIANS(?)) *
              COS(RADIANS(latitude)) *
              COS(RADIANS(longitude) - RADIANS(?)) +
              SIN(RADIANS(?)) *
              SIN(RADIANS(latitude))
            )
          )
        ) AS distance

      FROM vendors

      WHERE
        latitude IS NOT NULL
        AND longitude IS NOT NULL
        AND status = 'approved'
        AND is_active = 1

      HAVING distance <= ?
      ORDER BY distance ASC
      `,
      [lat, lng, lat, r]
    );

    res.json(rows);
  } catch (err) {
    console.error("Nearby vendors error:", err);
    res.status(500).json({ message: "Server error" });
  }
});



module.exports = router;
