const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const router = express.Router();

router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ message: "Email & password required" });

  db.query(
    "SELECT * FROM admins WHERE email=?",
    [email],
    async (err, rows) => {
      if (err) return res.status(500).json({ message: "Server error" });

      if (rows.length === 0)
        return res.status(401).json({ message: "Invalid credentials" });

      const admin = rows[0];

      const isMatch = await bcrypt.compare(password, admin.password);
      if (!isMatch)
        return res.status(401).json({ message: "Invalid credentials" });

      const token = jwt.sign(
        { id: admin.id, role: "admin" },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
      );

      res.json({
        token,
        admin: {
          id: admin.id,
          email: admin.email,
        },
      });
    }
  );
});

module.exports = router;
