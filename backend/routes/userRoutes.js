const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/verifytoken");
const db = require("../config/db");

/* =========================
   UPDATE USER LOCATION
========================= */
router.put("/update-location", verifyToken, async (req, res) => {
  try {
    // ✅ SAFETY CHECK
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userId = req.user.id;
    const { location } = req.body;

    if (!location) {
      return res.status(400).json({ message: "Location is required" });
    }

    await db.query(
      "UPDATE users SET location = ? WHERE id = ?",
      [location, userId]
    );

    res.json({ message: "Location updated successfully" });

  } catch (err) {
    console.error("Update location error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* =========================
   ADD NEW ADDRESS
========================= */
router.post("/add-address", verifyToken, async (req, res) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userId = req.user.id;
    const { address, lat, lng, label } = req.body;

    if (!address || !lat || !lng) {
      return res.status(400).json({ message: "Address, lat & lng required" });
    }

    await db.execute(
      `INSERT INTO user_addresses 
       (user_id, address, lat, lng, label) 
       VALUES (?, ?, ?, ?, ?)`,
      [userId, address, Number(lat), Number(lng), label || null]
    );

    res.json({ message: "Address saved" });

  } catch (err) {
    console.error("Add address error:", err);
    res.status(500).json({ message: "Server error" });
  }
});


/* =========================
   GET USER ADDRESSES
========================= */
router.get("/addresses", verifyToken, async (req, res) => {
  try {
    // ✅ SAFETY CHECK
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userId = req.user.id;

    const [rows] = await db.execute(
      "SELECT * FROM user_addresses WHERE user_id = ?",
      [userId]
    );

    res.json(rows);

  } catch (err) {
    console.error("Fetch address error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
