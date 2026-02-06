const express = require("express");
const router = express.Router();
const axios = require("axios");

router.get("/reverse-geocode", async (req, res) => {
  try {
    const { lat, lon } = req.query;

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
          "User-Agent": "YourAppName/1.0 (your@email.com)", // REQUIRED
        },
      }
    );

    res.json(response.data);
  } catch (err) {
    res.status(500).json({ message: "Location fetch failed" });
  }
});

module.exports = router;
