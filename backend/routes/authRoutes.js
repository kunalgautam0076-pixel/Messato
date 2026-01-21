const express = require("express");
const router = express.Router();

const vendorController = require("../controllers/vendorController");

const authController = require("../controllers/authController");
const { verifyUser } = require("../middleware/authMiddleware");

// 🔴 CRITICAL DEBUG (KEEP THIS)
console.log("authController:", authController);

// USER ROUTES
router.post("/signup", authController.signup);
router.post("/login", authController.login);

// // VENDOR ROUTES
router.post("/vendor/signup", authController.vendorSignup);
router.post("/vendor/login", authController.vendorLogin);


// SAVE / UPDATE VENDOR PROFILE
// router.post("/profile", verifyUser(), vendorController.saveProfile);

// GET VENDOR PROFILE
// router.get("/profile", verifyUser(), vendorController.getProfile);

module.exports = router;
