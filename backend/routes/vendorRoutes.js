

const express = require("express");
const router = express.Router();

const vendorController = require("../controllers/vendorController");
const upload = require("../middleware/upload");
const verifyToken = require("../middleware/verifytoken"); // ✅ universal middleware

/* =======================
   AUTH ROUTES
======================= */
router.post("/signup", vendorController.vendorSignup);
router.post("/login", vendorController.vendorLogin);

/* =======================
   DASHBOARD (PROTECTED)
======================= */
router.get("/dashboard", verifyToken, vendorController.vendorDashboard);

/* =======================
   MENU ROUTES (PROTECTED)
======================= */
router.post("/menu", verifyToken, upload.single("image"), vendorController.addMenu);
router.get("/menu", verifyToken, vendorController.getVendorMenu);
router.put("/menu/:id", verifyToken, upload.single("image"), vendorController.updateMenu);
router.delete("/menu/:id", verifyToken, vendorController.deleteMenu);

/* =======================
   ORDER ROUTES (PROTECTED)
======================= */
router.get("/orders", verifyToken, vendorController.getVendorOrders);
router.put("/orders/:id", verifyToken, vendorController.updateOrderStatus);
router.delete("/orders/:id", verifyToken, vendorController.deleteOrder);

/* =======================
   PAYMENTS ROUTE (PROTECTED)
======================= */
router.get(
  "/payments",
  verifyToken,
  vendorController.getVendorPayments
);

/* =======================
   REPORTS ROUTE (PROTECTED)
======================= */
router.get(
  "/reports",
  verifyToken,
  vendorController.getVendorReports
);



/* =======================
   PROFILE SAVE (PROTECTED)
======================= */
router.post(
  "/profile",
  verifyToken,
  upload.fields([
    { name: "profileImage", maxCount: 1 },
    { name: "fssaiCert", maxCount: 1 },
    { name: "gstCert", maxCount: 1 },
    { name: "shopAct", maxCount: 1 },
    { name: "addressDoc", maxCount: 1 },
    { name: "ownerId", maxCount: 1 }
  ]),
  vendorController.saveVendorProfile
);



module.exports = router;