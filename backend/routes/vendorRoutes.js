const express = require("express");
const router = express.Router();
const axios = require("axios");

const Vendor = require("../models/Vendor");
const VendorProfile = require("../models/VendorProfile");
const vendorController = require("../controllers/vendorController");
const upload = require("../middleware/upload");
const verifyToken = require("../middleware/verifytoken");
const checkVendorApproved = require("../middleware/checkVendorApproved");

/* =======================
   AUTH ROUTES
======================= */
router.post("/signup", vendorController.vendorSignup);
router.post("/login", vendorController.vendorLogin);

/* =======================
   STATUS CHECK
======================= */
router.get("/status", verifyToken, async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.auth.id);
    if (!vendor) return res.status(404).json({ message: "Vendor not found" });

    res.json({ status: vendor.status, reject_reason: vendor.reject_reason });
  } catch (err) {
    console.error("STATUS ERROR:", err);
    res.status(500).json({ message: "Failed to fetch status" });
  }
});

/* =======================
   DASHBOARD (PROTECTED)
======================= */
router.get("/dashboard", verifyToken, checkVendorApproved, vendorController.vendorDashboard);

/* =======================
   MENU ROUTES (APPROVED ONLY)
======================= */
router.post("/menu", verifyToken, checkVendorApproved, upload.array("images", 4), vendorController.addMenu);
router.get("/menu", verifyToken, checkVendorApproved, vendorController.getVendorMenu);
router.put("/menu/:id", verifyToken, checkVendorApproved, upload.array("images", 5), vendorController.updateMenu);
router.delete("/menu/:id", verifyToken, checkVendorApproved, vendorController.deleteMenu);

/* =======================
   ORDER ROUTES (APPROVED ONLY)
======================= */
router.get("/orders", verifyToken, checkVendorApproved, vendorController.getVendorOrders);
router.put("/orders/:id", verifyToken, checkVendorApproved, vendorController.updateOrderStatus);
router.delete("/orders/:id", verifyToken, checkVendorApproved, vendorController.deleteOrder);

/* =======================
   PAYMENTS
======================= */
router.get("/payments", verifyToken, checkVendorApproved, vendorController.getVendorPayments);

/* =======================
   REPORTS
======================= */
router.get("/reports", verifyToken, checkVendorApproved, vendorController.getVendorReports);

/* =======================
   PROFILE SAVE
======================= */
router.post(
  "/profile",
  verifyToken,
  upload.fields([
    { name: "profileImage", maxCount: 1 },
    { name: "fssaiCert", maxCount: 1 },
    { name: "gstCert", maxCount: 1 },
    { name: "aadhaarDoc", maxCount: 1 },
    { name: "panDoc", maxCount: 1 },
    { name: "ownerId", maxCount: 1 }
  ]),
  vendorController.saveVendorProfile
);

/* =======================
   GET VENDOR PROFILE
======================= */
router.get("/profile", verifyToken, async (req, res) => {
  try {
    const profile = await VendorProfile.findOne({ vendor_id: req.auth.id });
    if (!profile) return res.json(null);
    res.json(profile);
  } catch (err) {
    console.error("PROFILE FETCH ERROR:", err);
    res.status(500).json({ message: "Failed to fetch profile" });
  }
});

/* =======================
   REVERSE GEOCODE
======================= */
router.get("/reverse-geocode", async (req, res) => {
  try {
    const { lat, lng } = req.query;
    const response = await axios.get("https://nominatim.openstreetmap.org/reverse", {
      params: { format: "json", lat, lon: lng, "accept-language": "en" },
      headers: { "User-Agent": "mess-app" }
    });
    res.json(response.data);
  } catch (error) {
    console.error("Reverse geocode error:", error.message);
    res.status(500).json({ message: "Failed to fetch location" });
  }
});

/* =======================
   NOTIFICATIONS
======================= */
router.get("/notifications", verifyToken, async (req, res) => {
  const VendorNotification = require("../models/VendorNotification");
  try {
    const notes = await VendorNotification.find({ vendor_id: req.auth.id }).sort({ created_at: -1 });
    res.json(notes);
  } catch {
    res.json([]);
  }
});

/* =======================
   EARNINGS DASHBOARD
======================= */
router.get("/earnings-dashboard", verifyToken, vendorController.getVendorEarningsDashboard);

module.exports = router;
