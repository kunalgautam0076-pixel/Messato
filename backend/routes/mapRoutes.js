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
   📍 GET NEARBY TIFFIN SERVICES
========================= */
router.get("/nearby", async (req, res) => {
  const { lat, lng, radius = 5 } = req.query;

  if (!lat || !lng) {
    return res.status(400).json({ error: "lat and lng required" });
  }

  const query = `
    SELECT 
      id, name, address, latitude, longitude,
      (
        6371 * acos(
          cos(radians(?)) *
          cos(radians(latitude)) *
          cos(radians(longitude) - radians(?)) +
          sin(radians(?)) *
          sin(radians(latitude))
        )
      ) AS distance
    FROM tiffin_services
    HAVING distance <= ?
    ORDER BY distance ASC
  `;

  try {
    const [rows] = await db.query(query, [
      lat,
      lng,
      lat,
      Number(radius),
    ]);

    res.json({ services: rows });
  } catch (err) {
    console.error("Nearby services error:", err.message);
    res.status(500).json({ error: "Failed to fetch nearby services" });
  }
});

/* =========================
   📍 REVERSE GEOCODING (FIXED)
========================= */
router.get("/reverse", async (req, res) => {
  const { lat, lon } = req.query;

  if (!lat || !lon) {
    return res.status(400).json({ error: "lat and lon required" });
  }

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`;

    const response = await fetch(url, {
      headers: {
        // 🔥 ABSOLUTELY REQUIRED
        "User-Agent": "MessatoApp/1.0 (contact@messato.com)",
        "Accept": "application/json",
      },
    });

    if (!response.ok) {
      const text = await response.text();
      console.error("Nominatim response:", response.status, text);
      return res.status(500).json({ error: "Nominatim request failed" });
    }

    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error("Reverse geocode error:", err);
    res.status(500).json({ error: "Reverse geocoding failed" });
  }
});

module.exports = router;
