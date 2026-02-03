const express = require("express");
const router = express.Router();
const db = require("../config/db");

/* 🔹 GET user food preference */
router.get("/food-type/:userId", (req, res) => {
  const { userId } = req.params;

  db.promise().query(
    "SELECT food_type FROM users WHERE id = ?",
    [userId],
    (err, results) => {
      if (err) {
        console.error("DB ERROR:", err);
        return res.status(500).json({ message: "Database error" });
      }

      if (!results.length) {
        return res.json({ food_type: "Veg" }); // default
      }

      res.json({
        food_type: results[0].food_type
      });
    }
  );
});

/* 🔹 UPDATE user food preference */
router.post("/food-preference", (req, res) => {
  const { userId, foodPreference } = req.body;

  if (!userId || !foodPreference) {
    return res.status(400).json({
      message: "userId and foodPreference required"
    });
  }

  db.promise().query(
    "UPDATE users SET food_type = ? WHERE id = ?",
    [foodPreference, userId],
    (err, result) => {
      if (err) {
        console.error("UPDATE ERROR:", err);
        return res.status(500).json({ message: "Update failed" });
      }

      res.json({
        message: "Food preference updated successfully"
      });
    }
  );
});

module.exports = router;
