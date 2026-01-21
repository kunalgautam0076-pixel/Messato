const express = require("express");
const router = express.Router();
// const vendorController = require("../controllers/vendorController");
// const authMiddleware = require("../middleware/authMiddleware"); // ✅ FIXED

const {
  vendorSignup,
  vendorLogin
} = require("../controllers/vendorController");

// VENDOR AUTH ROUTES
router.post("/signup", vendorSignup);
router.post("/login", vendorLogin);
// router.post("/profile", authMiddleware, vendorController.saveProfile);
// router.get("/profile", authMiddleware, vendorController.getProfile);


module.exports = router;
