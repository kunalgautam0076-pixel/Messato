const express = require("express");
const router = express.Router();

const { signup, login } = require("../controllers/authController");

// ✅ PASS FUNCTION REFERENCE (NO BRACKETS)
router.post("/signup", signup);
router.post("/login", login);

module.exports = router;
