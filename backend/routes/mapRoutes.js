const express = require("express");
const router = express.Router();
const mysql = require("mysql2/promise");
const { URL } = require("url");

const dbUrl = new URL(process.env.MYSQL_SERVICE_URL);

const db = mysql.createPool({
  host: dbUrl.hostname,
  port: dbUrl.port,
  user: dbUrl.username,
  password: dbUrl.password,
  database: dbUrl.pathname.replace("/", ""),
  ssl: { rejectUnauthorized: false },
});

// 📍 Get nearby tiffin services
router.get("/nearby", async (req, res) => {
  const { lat, lng, radius } = req.query;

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
  res.json({ services: [] });

  try {
    const [rows] = await db.query(query, [lat, lng, lat, radius]);
    res.json({ services: rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
