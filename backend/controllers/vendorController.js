const Vendor = require("../models/vendorModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

/* =================================================
   🔹 VENDOR SIGNUP
================================================= */
const vendorSignup = (req, res) => {
  const { shopName, ownerName, email, phone, location, password } = req.body;

  if (!shopName || !ownerName || !email || !phone || !location || !password) {
    return res.status(400).json({ message: "All fields required" });
  }

  Vendor.createVendor(
    { shopName, ownerName, email, phone, location, password },
    (err) => {
      if (err) {
        if (err.message === "VENDOR_EXISTS") {
          return res.status(400).json({ message: "Vendor already exists" });
        }
        return res.status(500).json({ message: "Server error" });
      }

      res.status(201).json({ message: "Vendor registered successfully" });
    }
  );
};

/* =================================================
   🔹 VENDOR LOGIN (FIXED FOR vendor_id)
================================================= */
const vendorLogin = (req, res) => {
  const { email, password } = req.body;

  Vendor.findVendorByEmail(email, async (err, vendor) => {
    if (err || !vendor) {
      return res.status(404).json({ message: "Vendor not found" });
    }

    const isMatch = await bcrypt.compare(password, vendor.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Wrong password" });
    }

    // ✅ JWT TOKEN (USE vendor_id)
    const token = jwt.sign(
      { id: vendor.vendor_id, role: "vendor" },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // ✅ SESSION (USE vendor_id)
    req.session.user = {
      id: vendor.vendor_id,
      role: "vendor"
    };

    res.json({
      message: "Login successful",
      token,
      vendor: {
        id: vendor.vendor_id,
        shopName: vendor.shop_name,
        ownerName: vendor.owner_name,
        email: vendor.email,
        status: vendor.status
      }
    });
  });
};

module.exports = {
  vendorSignup,
  vendorLogin
};
