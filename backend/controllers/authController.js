const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
bcrypt.hash("admin123", 10).then(console.log);

exports.signup = (req, res) => {
  const { name, email, password,user_number } = req.body;

  if (!name || !email || !password||!user_number) {
    return res.status(400).json({ message: "All fields required" });
  }

  db.get(
    "SELECT id FROM users WHERE email = ?",
    [email],
    (err, user) => {
      if (err) {
        console.error("SELECT ERROR:", err.message);
        return res.status(500).json({ message: err.message });
      }

      if (user) {
        return res.status(400).json({ message: "User already exists" });
      }

      bcrypt.hash(password, 10, (err, hashedPassword) => {
        if (err) {
          return res.status(500).json({ message: "Hash error" });
        }

        db.run(
          "INSERT INTO users (name, email, password, role,user_number) VALUES (?, ?, ?, ?,?)",
          [name, email, hashedPassword, "user",user_number],
          function (err) {
            if (err) {
              console.error("INSERT ERROR:", err.message);
              return res.status(500).json({ message: err.message });
            }

            res.status(201).json({
              message: "Signup successful",
              userId: this.lastID
            });
          }
        );
      });
    }
  );
};
// LOGIN (THIS VALIDATES DATABASE)
exports.login = (req, res) => {
  const { email, password } = req.body;

  db.get(
    "SELECT * FROM users WHERE email = ?",
    [email],
    async (err, user) => {
      if (!user) {
        return res.status(401).json({ message: "User not found" });
      }

      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return res.status(401).json({ message: "Wrong password" });
      }

      res.json({ message: "Login successful" });
    }
  );
};



// vendor

const Vendor = require("../models/vendorModel");

// 🔹 VENDOR SIGNUP
exports.vendorSignup = (req, res) => {
  Vendor.createVendor(req.body, (err) => {
    if (err) {
      return res.status(400).json({ message: "Vendor already exists" });
    }
    res.json({ message: "Vendor registered successfully" });
  });
};

// 🔹 VENDOR LOGIN
exports.vendorLogin = (req, res) => {
  const { email, password } = req.body;

  Vendor.findVendorByEmail(email, (err, vendor) => {
    if (!vendor) {
      return res.status(404).json({ message: "Vendor not found" });
    }

    if (vendor.password !== password) {
      return res.status(401).json({ message: "Wrong password" });
    }

    res.json({
      message: "Login successful",
      vendorId: vendor.id
    });
  });
};
