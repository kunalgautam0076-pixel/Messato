const express = require("express");
const router = express.Router();
const verifyAdmin = require("../middleware/verifyAdmin");

router.get("/dashboard", verifyAdmin, (req, res) => {
  res.json({
    message: "Admin dashboard route working ✅"
  });
});

module.exports = router;
