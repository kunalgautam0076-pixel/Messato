
const express = require("express");
const router = express.Router();
const vendorController = require("../controllers/vendorController");
const upload = require("../middleware/upload"); // ✅ FIXED

// AUTH ROUTES
router.post("/signup", vendorController.vendorSignup);
router.post("/login", vendorController.vendorLogin);
router.get("/dashboard", vendorController.vendorDashboard);

// MENU ROUTES
router.post("/menu", upload.single("image"), vendorController.addMenu);
router.get("/menu", vendorController.getVendorMenu);
router.delete("/menu/:id", vendorController.deleteMenu);
router.put( "/menu/:id",upload.single("image"), vendorController.updateMenu);


// VENDOR ORDER ROUTES (🔥 FIXED HERE)
router.get("/orders", vendorController.getVendorOrders);
router.put("/orders/:id", vendorController.updateOrderStatus);
router.delete("/orders/:id", vendorController.deleteOrder);




module.exports = router;

