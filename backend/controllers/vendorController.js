


const Vendor = require("../models/vendorModel");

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
        return res.status(400).json({
          message: "Vendor already exists"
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

  Vendor.findVendorByEmail(email, (err, vendor) => {
    if (err || !vendor) {
      return res.status(404).json({
        message: "Vendor not found"
      });
    }

    if (vendor.password !== password) {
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
