const express = require("express");
const db = require("../config/db");
const verifyAdmin = require("../middleware/verifyAdmin");

const router = express.Router();

// GET all users (admin only)
router.get("/users", verifyAdmin, (req, res) => {
  db.all("SELECT * FROM users", [], (err, users) => {
    if (err) {
      console.log("DB ERROR:", err.message);
      return res.status(500).json({ message: "DB error", error: err.message });
    }

    console.log("USERS FETCHED:", users.length);
    res.json({
      users
    });
  });
});

module.exports = router;
