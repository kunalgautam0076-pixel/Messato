const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/verifytoken");
const User = require("../models/User");
const UserAddress = require("../models/UserAddress");
const Review = require("../models/Review");
const mongoose = require("mongoose");

/* =========================
   UPDATE USER LOCATION
========================= */
router.put("/update-location", verifyToken, async (req, res) => {
  try {
    const userId = req.auth.id;
    const { location } = req.body;

    if (!location) {
      return res.status(400).json({ message: "Location is required" });
    }

    await User.findByIdAndUpdate(userId, { location });
    res.json({ message: "Location updated successfully" });

  } catch (err) {
    console.error("Update location error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* =========================
   ADD NEW ADDRESS
========================= */
router.post("/add-address", verifyToken, async (req, res) => {
  try {
    const userId = req.user?.id || req.auth?.id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const { address, lat, lng, label } = req.body;
    if (!address || !lat || !lng) {
      return res.status(400).json({ message: "Address, lat & lng required" });
    }

    await UserAddress.create({
      user_id: userId,
      address,
      lat: Number(lat),
      lng: Number(lng),
      label: label || null
    });

    res.json({ message: "Address saved" });

  } catch (err) {
    console.error("Add address error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* =========================
   GET USER ADDRESSES
========================= */
router.get("/addresses", verifyToken, async (req, res) => {
  try {
    const userId = req.user?.id || req.auth?.id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const addresses = await UserAddress.find({ user_id: userId });
    res.json(addresses);

  } catch (err) {
    console.error("Fetch address error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* =========================
   ADD REVIEW
========================= */
router.post("/reviews", verifyToken, async (req, res) => {
  try {
    const { order_id, vendor_id, menu_id, rating, comment } = req.body;
    const userId = req.user?.id || req.auth?.id;

    if (!order_id || !rating) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    await Review.create({
      order_id,
      vendor_id: vendor_id || null,
      menu_id: menu_id || null,
      user_id: userId,
      rating,
      comment: comment || null,
      status: "active"
    });

    res.json({ message: "Review added successfully" });

  } catch (err) {
    console.error("❌ REVIEW INSERT ERROR:", err);
    res.status(500).json({ message: "Server error while adding review" });
  }
});

module.exports = router;
