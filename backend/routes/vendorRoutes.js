

const express = require("express");
const router = express.Router();
const vendorController = require("../controllers/vendorController");
const upload = require("../middleware/upload");
const verifyVendor = require("../middleware/verifyVendor");


/* =======================
   AUTH ROUTES
======================= */
router.post("/signup", vendorController.vendorSignup);
router.post("/login", vendorController.vendorLogin);

// dashboard should be protected
router.get("/dashboard", verifyVendor, vendorController.vendorDashboard);

/* =======================
   MENU ROUTES  ✅ FIXED
======================= */


// MENU ROUTES (JWT PROTECTED)
router.post("/menu", verifyVendor, upload.single("image"), vendorController.addMenu);
router.get("/menu", verifyVendor, vendorController.getVendorMenu);
router.put("/menu/:id", verifyVendor, upload.single("image"), vendorController.updateMenu);
router.delete("/menu/:id", verifyVendor, vendorController.deleteMenu);


// 🔐 GET vendor menu (PROTECTED)
router.get("/menu", verifyVendor, vendorController.getVendorMenu);

// 🔐 ADD menu
router.post(
  "/menu",
  verifyVendor,
  upload.single("image"),
  vendorController.addMenu
);

// 🔐 UPDATE menu
router.put(
  "/menu/:id",
  verifyVendor,
  upload.single("image"),
  vendorController.updateMenu
);

// 🔐 DELETE menu
router.delete(
  "/menu/:id",
  verifyVendor,
  vendorController.deleteMenu
);

/* =======================
   VENDOR ORDER ROUTES
======================= */
router.get("/orders", verifyVendor, vendorController.getVendorOrders);
router.put("/orders/:id", verifyVendor, vendorController.updateOrderStatus);
router.delete("/orders/:id", verifyVendor, vendorController.deleteOrder);



router.post(
  "/orders/:id/verify-otp",
  verifyVendor,
  vendorController.verifyDeliveryOtp
);

router.post(
  "/orders/:id/send-otp",
  verifyVendor,
  vendorController.sendDeliveryOtp
);

// mnmbvnjbvnsdb
  router.get("/payments", verifyVendor, vendorController.getVendorPayments);



/* =======================
   📊 VENDOR REPORTS
======================= */
router.get(
  "/reports",
  verifyVendor,
  vendorController.getVendorReports
);

/* =================================================
   SAVE / UPDATE VENDOR PROFILE  ✅
================================================= */
router.post(
  "/profile",
  verifyVendor,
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

/* =======================
   NEARBY VENDORS
======================= */
router.get("/nearby", async (req, res) => {
  try {
    const { lat, lng } = req.query;

    const [rows] = await db.execute(`
      SELECT *,
      (6371 * acos(
        cos(radians(${lat})) *
        cos(radians(latitude)) *
        cos(radians(longitude) - radians(${lng})) +
        sin(radians(${lat})) *
        sin(radians(latitude))
      )) AS distance
      FROM vendors
      HAVING distance <= 1
    `);

    res.json(rows);
  } catch (err) {
    console.error("Nearby vendors error:", err);
    res.status(500).json({ message: "Server error" });
  }
});



module.exports = router;