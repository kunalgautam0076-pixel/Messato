const express = require("express");
const axios = require("axios");
const router = express.Router();

// 🌍 Reverse geocoding proxy
router.get("/reverse-geocode", async (req, res) => {
  try {
    const { lat, lon } = req.query;

    if (!lat || !lon) {
      return res.status(400).json({ message: "lat & lon required" });
    }

    const response = await axios.get(
      "https://nominatim.openstreetmap.org/reverse",
      {
        params: {
          format: "json",
          lat,
          lon,
          "accept-language": "en",
        },
        headers: {
          "User-Agent": "MessatoApp/1.0 (admin@messato.com)", // REQUIRED by Nominatim
        },
        timeout: 8000,
      }
    );

    res.json(response.data);
  } catch (err) {
    console.error("Reverse geocode error:", err.message);
    res.status(500).json({ message: "Location fetch failed" });
  }
});

module.exports = router;
