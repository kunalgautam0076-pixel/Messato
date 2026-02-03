
const express = require("express");
const router = express.Router();
const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const sendEmail = require("../utils/sendEmail");

/* =====================
   ADMIN LOGIN
===================== */
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.query("SELECT * FROM admins WHERE email=?", [email], async (err, rows) => {
    if (rows.length === 0)
      return res.status(401).json({ message: "Invalid credentials" });

    const admin = rows[0];
    const match = await bcrypt.compare(password, admin.password);
    if (!match)
      return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: admin.id, role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // ✅ AUDIT LOG
    db.query(
      `INSERT INTO admin_audit_logs
       (admin_id, entity, action, description, ip_address)
       VALUES (?, 'admin', 'login', 'Admin logged in', ?)`,
      [admin.id, req.ip]
    );

    res.json({ token });
  });
});

/* =====================
   ADMIN LOGOUT
===================== */
router.post("/logout", (req, res) => {
  const auth = req.headers.authorization || "";
  if (auth.startsWith("Bearer ")) {
    try {
      const decoded = jwt.verify(auth.split(" ")[1], process.env.JWT_SECRET);

      db.query(
        `INSERT INTO admin_audit_logs
         (admin_id, entity, action, description, ip_address)
         VALUES (?, 'admin', 'logout', 'Admin logged out', ?)`,
        [decoded.id, req.ip]
      );
    } catch {}
  }

  res.json({ success: true });
});

module.exports = router;
