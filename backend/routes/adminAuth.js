// const express = require("express");
// const bcrypt = require("bcryptjs");
// const jwt = require("jsonwebtoken");
// const db = require("../config/db");

// const router = express.Router();

// const JWT_SECRET = "MESSATO_ADMIN_SECRET";
// router.post("/login", (req, res) => {

//   // ✅ FIRST check req.body
//   if (!req.body) {
//     return res.status(400).json({ message: "Request body missing" });
//   }

//   // ✅ THEN destructure
//   const { email, password } = req.body;

//   if (!email || !password) {
//     return res.status(400).json({ message: "Email & password required" });
//   }

//  db.get(
//   "SELECT * FROM admins WHERE email = ?",
//   [email],
//   async (err, admin) => {
//     if (err) {
//       console.log("❌ SQLITE ERROR:", err);   // 👈 ADD THIS
//       return res.status(500).json({ message: "DB error", error: err.message });
//     }

//     if (!admin) {
//       return res.status(401).json({ message: "Admin not found" });
//     }

//     const isMatch = await bcrypt.compare(password, admin.password);
//     if (!isMatch) {
//       return res.status(401).json({ message: "Invalid password" });
//     }

//     const token = jwt.sign(
//       { id: admin.id, role: admin.role },
//       JWT_SECRET,
//       { expiresIn: "1d" }
//     );

//     res.json({
//       message: "Login successful",
//       token,
//       admin: {
//         id: admin.id,
//         name: admin.name,
//         email: admin.email,
//         role: admin.role,
//       },
//     });
//   }
// );
// });

// module.exports = router;


const express = require("express");
const router = express.Router();
const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

/* =====================
   ADMIN LOGIN
===================== */
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ message: "All fields required" });

  db.query(
    "SELECT * FROM admins WHERE email=?",
    [email],
    (err, result) => {
      if (err) return res.status(500).json(err);

      if (result.length === 0)
        return res.status(401).json({ message: "Invalid credentials" });

      const admin = result[0];

      const isMatch = bcrypt.compareSync(password, admin.password);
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
          name: admin.name,
          email: admin.email,
        },
      });
    }
  );
});

module.exports = router;


