const Vendor = require("../models/vendorModel");
const bcrypt = require("bcryptjs");

/* =================================================
   🔹 VENDOR SIGNUP
================================================= */
const vendorSignup = (req, res) => {
  const {
    shopName,
    ownerName,
    email,
    phone,
    location,
    password
  } = req.body;

  Vendor.createVendor(
    {
      shopName,
      ownerName,
      email,
      phone,
      location,
      password
    },
    (err) => {
      if (err) {
        if (err.message === "VENDOR_EXISTS") {
          return res.status(400).json({
            message: "Vendor already exists"
          });
        }

        return res.status(500).json({
          message: "Server error",
          error: err.message
        });
      }

      res.status(201).json({
        message: "Vendor registered successfully"
      });
    }
  );
};

/* =================================================
   🔹 VENDOR LOGIN
================================================= */
const vendorLogin = (req, res) => {
  const { email, password } = req.body;

  Vendor.findVendorByEmail(email, async (err, vendor) => {
    if (err || !vendor) {
      return res.status(404).json({
        message: "Vendor not found"
      });
    }

    const isMatch = await bcrypt.compare(password, vendor.password);
    if (!isMatch) {
      return res.status(401).json({
        message: "Wrong password"
      });
    }

    res.json({
      message: "Login successful",
      vendorId: vendor.id
    });
  });
};

/* =================================================
   🔹 SAVE VENDOR PROFILE
================================================= */
const saveProfile = (req, res) => {
  const vendorId = req.user.id; // from authMiddleware

  Vendor.saveVendorProfile(
    {
      ...req.body,
      vendor_id: vendorId
    },
    (err) => {
      if (err) {
        console.error("PROFILE SAVE ERROR ❌", err);
        return res.status(500).json({
          message: "Failed to save vendor profile"
        });
      }

      res.json({
        message: "Vendor profile saved successfully"
      });
    }
  );
};

/* =================================================
   🔹 GET VENDOR PROFILE
================================================= */
const getProfile = (req, res) => {
  const vendorId = req.user.id;

  Vendor.getVendorProfile(vendorId, (err, result) => {
    if (err) {
      console.error("PROFILE FETCH ERROR ❌", err);
      return res.status(500).json({
        message: "Failed to fetch vendor profile"
      });
    }

    res.json(result[0] || {});
  });
};

/* =================================================
   ✅ EXPORTS (VERY IMPORTANT)
================================================= */
module.exports = {
  vendorSignup,
  vendorLogin,
  saveProfile,
  getProfile
};
