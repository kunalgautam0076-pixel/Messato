const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const router = express.Router();

const JWT_SECRET = "MESSATO_ADMIN_SECRET";
router.post("/login", (req, res) => {

  // ✅ FIRST check req.body
  if (!req.body) {
    return res.status(400).json({ message: "Request body missing" });
  }

  // ✅ THEN destructure
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email & password required" });
  }

 db.get(
  "SELECT * FROM admins WHERE email = ?",
  [email],
  async (err, admin) => {
    if (err) {
      console.log("❌ SQLITE ERROR:", err);   // 👈 ADD THIS
      return res.status(500).json({ message: "DB error", error: err.message });
    }

    if (!admin) {
      return res.status(401).json({ message: "Admin not found" });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid password" });
    }

    const token = jwt.sign(
      { id: admin.id, role: admin.role },
      JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful",
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  }
);
});

module.exports = router;
