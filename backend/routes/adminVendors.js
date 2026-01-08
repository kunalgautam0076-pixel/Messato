const express = require("express");
const db = require("../config/db");
const verifyAdmin = require("../middleware/verifyAdmin");

const router = express.Router();

/**
 * GET /api/admin/users
 * Fetch all users (admin only)
 */
router.get("/users", verifyAdmin, (req, res) => {
  db.all(
    "SELECT * FROM users",
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({
          message: "DB error",
          error: err.message
        });
      }

      res.json({
        message: "Users fetched",
        users: rows
      });
    }
  );
});

module.exports = router;
