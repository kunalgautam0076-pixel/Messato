const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/verifytoken");
const db = require("../config/db"); // your mysql connection

router.put("/update-location", verifyToken, async (req, res) => {
  try {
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

module.exports = router;
