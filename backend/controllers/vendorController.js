const Vendor = require("../models/vendorModel");
const bcrypt = require("bcryptjs");

// 🔹 VENDOR SIGNUP
exports.vendorSignup = (req, res) => {
  const {
    shopName,
    ownerName,
    email,
    phone,
    location,
    password
  } = req.body;

  if (!shopName || !ownerName || !email || !phone || !location || !password) {
    return res.status(400).json({
      message: "All fields are required"
    });
  }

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

// 🔹 VENDOR LOGIN
exports.vendorLogin = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Email and password required"
    });
  }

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
      vendor: {
        id: vendor.id,
        shopName: vendor.shopName,
        ownerName: vendor.ownerName,
        email: vendor.email,
        phone: vendor.phone,
        location: vendor.location
      }
    });
  });
};
