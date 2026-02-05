const express = require("express");
const router = express.Router();
const vendorController = require("../controllers/vendorController");
const upload = require("../middleware/upload"); // ✅ FIXED


// =======================
// AUTH ROUTES
// =======================
router.post("/signup", vendorController.vendorSignup);
router.post("/login", vendorController.vendorLogin);
router.get("/dashboard", vendorController.vendorDashboard);

// =======================
// MENU ROUTES
// =======================
router.post("/menu", upload.single("image"), vendorController.addMenu);
router.get("/menu", vendorController.getVendorMenu);
router.delete("/menu/:id", vendorController.deleteMenu);
router.put("/menu/:id", upload.single("image"), vendorController.updateMenu);

// =======================
// VENDOR ORDER ROUTES
// =======================
router.get("/orders", vendorController.getVendorOrders);
router.put("/orders/:id", vendorController.updateOrderStatus);
router.delete("/orders/:id", vendorController.deleteOrder);

// =================================================
// SAVE / UPDATE VENDOR PROFILE  ✅ (IMPORTANT)
// =================================================
// SAVE / UPDATE VENDOR PROFILE
router.post(
  "/profile",
  upload.fields([
    { name: "profileImage", maxCount: 1 },
    { name: "fssaiCert", maxCount: 1 },
    { name: "gstCert", maxCount: 1 },
    { name: "shopAct", maxCount: 1 },

    // 🔥 THESE WERE MISSING
    { name: "addressDoc", maxCount: 1 },
    { name: "ownerId", maxCount: 1 }
  ]),
  vendorController.saveVendorProfile
);


// SAVE / UPDATE VENDOR PROFILE
router.post(
  "/profile",
  upload.fields([
    { name: "profileImage", maxCount: 1 },
    { name: "fssaiCert", maxCount: 1 },
    { name: "gstCert", maxCount: 1 },
    { name: "shopAct", maxCount: 1 }
  ]),
  vendorController.saveVendorProfile
);

router.post(
  "/menu",
  upload.single("image"),   // ⚠️ YE SABSE PEHLE
  vendorController.addMenu
);

router.get("/nearby", async (req, res) => {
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
});
module.exports = router;
