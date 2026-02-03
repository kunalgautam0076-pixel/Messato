// const express = require("express");
// const bcrypt = require("bcrypt");
// const jwt = require("jsonwebtoken");
// const db = require("../config/db");
// const logAdminAction = require("../middleware/auditLogger");

// const router = express.Router();

// router.post("/login", (req, res) => {
//   const { email, password } = req.body;

//   if (!email || !password)
//     return res.status(400).json({ message: "Email & password required" });

//   db.promise().query(
//     "SELECT * FROM admins WHERE email=?",
//     [email],
//     async (err, rows) => {
//       if (err) return res.status(500).json({ message: "Server error" });

//       if (rows.length === 0)
//         return res.status(401).json({ message: "Invalid credentials" });

//       const admin = rows[0];

//       const isMatch = await bcrypt.compare(password, admin.password);
//       if (!isMatch)
//         return res.status(401).json({ message: "Invalid credentials" });

//       const token = jwt.sign(
//         { id: admin.id, role: "admin" },
//         process.env.JWT_SECRET,
//         { expiresIn: "1d" }
//       );

//       res.json({
//         token,
//         admin: {
//           id: admin.id,
//           email: admin.email,
//         },
//       });
//     }
//   );
// });


// router.post("/forgot-password", (req, res) => {
//   const { email } = req.body;

//   if (!email)
//     return res.status(400).json({ message: "Email required" });

//   db.promise().query(
//     "SELECT * FROM admins WHERE email=?",
//     [email],
//     (err, result) => {
//       if (err) return res.status(500).json(err);

//       if (result.length === 0)
//         return res.status(404).json({ message: "Admin not found" });

//       const token = require("crypto").randomBytes(32).toString("hex");
//       const expiry = Date.now() + 1000 * 60 * 15; // ⏱ 15 mins

//       db.promise().query(
//         "UPDATE admins SET reset_token=?, reset_token_expiry=? WHERE email=?",
//         [token, expiry, email]
//       );

//       /* 🔗 FRONTEND LINK */
//       const resetLink = `http://localhost:5173/admin-reset-password/${token}`;

//       console.log("🔗 RESET LINK:", resetLink);

//       // 👉 production me yaha EMAIL bhejna (nodemailer)
//       res.json({
//         message: "Password reset link sent",
//         resetLink // dev only
//       });
//     }
//   );
// });


// router.post("/reset-password/:token", async (req, res) => {
//   const { token } = req.params;
//   const { password } = req.body;

//   if (!password)
//     return res.status(400).json({ message: "Password required" });

//   db.promise().query(
//     "SELECT * FROM admins WHERE reset_token=? AND reset_token_expiry > ?",
//     [token, Date.now()],
//     async (err, result) => {
//       if (err) return res.status(500).json(err);

//       if (result.length === 0)
//         return res.status(400).json({ message: "Invalid or expired token" });

//       const hashed = await bcrypt.hash(password, 10);

//       db.promise().query(
//         `UPDATE admins 
//          SET password=?, reset_token=NULL, reset_token_expiry=NULL 
//          WHERE id=?`,
//         [hashed, result[0].id]
//       );

//       res.json({ message: "Password reset successful" });
//     }
//   );
// });


// router.post("/login", async (req, res) => {
//   const { email, password } = req.body;

//   db.promise().query(
//     "SELECT * FROM admins WHERE email=?",
//     [email],
//     async (err, result) => {
//       if (err) return res.status(500).json({ message: "DB error" });

//       if (result.length === 0) {
//         logAdminAction({
//           adminId: null,
//           action: "FAILED_LOGIN",
//           description: `Invalid email: ${email}`,
//           req
//         });
//         return res.status(401).json({ message: "Invalid credentials" });
//       }

//       const admin = result[0];
//       const match = await bcrypt.compare(password, admin.password);
//       if (!match) {
//         logAdminAction({
//           adminId: admin.id,
//           action: "FAILED_LOGIN",
//           description: "Wrong password",
//           req
//         });
//         return res.status(401).json({ message: "Invalid credentials" });
//       }

//       logAdminAction({
//         adminId: admin.id,
//         action: "LOGIN",
//         description: "Admin logged in",
//         req
//       });

//       const token = jwt.sign(
//         { id: admin.id, role: "admin" },
//         process.env.JWT_SECRET,
//         { expiresIn: "1d" }
//       );

//       res.json({ token });
//     }
//   );
// });


// module.exports = router;
