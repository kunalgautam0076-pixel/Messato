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


exports.vendorLogin = (req, res) => {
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

    // ✅ CREATE SESSION (THIS CREATES COOKIE)
    req.session.userId = vendor.id;
    req.session.role = "vendor";

    console.log("✅ VENDOR SESSION CREATED:", req.session);

    // 🔐 OPTIONAL JWT (KEEP IF YOU WANT)
    const token = jwt.sign(
      {
        id: vendor.id,
        email: vendor.email,
        role: "vendor"
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      success: true,
      message: "Login successful",
      token, // optional
      vendor: {
        id: vendor.id,
        shopName: vendor.shop_name,
        email: vendor.email,
        status: vendor.status
      }
    });
  });
};
