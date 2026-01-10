const express = require("express");
const router = express.Router();

const {
  vendorSignup,
  vendorLogin
} = require("../controllers/vendorController");

// VENDOR AUTH ROUTES
router.post("/signup", vendorSignup);
router.post("/login", vendorLogin);

module.exports = router;
