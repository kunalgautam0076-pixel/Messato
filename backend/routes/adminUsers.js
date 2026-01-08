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
    "SELECT id, name, email, created_at FROM users",
    [],
    (err, users) => {
      if (err) {
        return res.status(500).json({
          message: "DB error",
          error: err.message
        });
      }

      res.json({
        message: "Users fetched successfully",
        users
      });
    }
  );
});


module.exports = router;
