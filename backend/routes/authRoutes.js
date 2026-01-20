const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");

// 🔴 CRITICAL DEBUG (KEEP THIS)
console.log("authController:", authController);
console.log("authController loaded:", Object.keys(authController));
// USER ROUTES
router.post("/signup", authController.signup);
router.post("/login", authController.login);

// // VENDOR ROUTES
router.post("/vendor/signup", authController.vendorSignup);
router.post("/vendor/login", authController.vendorLogin);
router.get("/auth-check", authController.authCheck);
router.post("/logout", authController.logout);

module.exports = router;
