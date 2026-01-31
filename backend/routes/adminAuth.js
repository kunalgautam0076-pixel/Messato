// const express = require("express");
// const router = express.Router();
// const db = require("../config/db");
// const bcrypt = require("bcryptjs");
// const jwt = require("jsonwebtoken");
// const crypto = require("crypto");
// const sendEmail = require("../utils/sendEmail");
// const logAdminAction = require("../utils/auditLogger");

// /* =====================
//    ADMIN REGISTER
// ===================== */
// router.post("/register", async (req, res) => {
//   const { name, email, password } = req.body;

//   if (!name || !email || !password)
//     return res.status(400).json({ message: "All fields required" });

//   if (password.length < 6)
//     return res.status(400).json({ message: "Password min 6 chars" });

//   try {
//     const hashedPassword = await bcrypt.hash(password, 10);

//     db.query(
//       "INSERT INTO admins (name, email, password) VALUES (?, ?, ?)",
//       [name, email, hashedPassword],
//       (err, result) => {
//         if (err) {
//           if (err.code === "ER_DUP_ENTRY")
//             return res.status(400).json({ message: "Admin already exists" });

//           return res.status(500).json({ message: "DB error" });
//         }

//         logAdminAction({
//           adminId: result.insertId,
//           action: "register",
//           description: "Admin account created",
//           req
//         });

//         res.json({ message: "Admin registered successfully" });
//       }
//     );
//   } catch {
//     res.status(500).json({ message: "Server error" });
//   }
// });

// /* =====================
//    ADMIN LOGIN
// ===================== */
// // router.post("/login", (req, res) => {
// //   const { email, password } = req.body;

// //   if (!email || !password)
// //     return res.status(400).json({ message: "Email & password required" });

// //   db.query(
// //   `INSERT INTO admin_audit_logs
// //    (admin_id, entity, action, description, ip_address)
// //    VALUES (?, 'admin', 'login', 'Admin logged in', ?)`,
// //   [admin.id, req.ip]
// // );


// //   db.query("SELECT * FROM admins WHERE email=?", [email], async (err, rows) => {
// //     if (err) return res.status(500).json({ message: "DB error" });
// //     if (rows.length === 0)
// //       return res.status(401).json({ message: "Invalid credentials" });

// //     const admin = rows[0];
// //     const match = await bcrypt.compare(password, admin.password);
// //     if (!match)
// //       return res.status(401).json({ message: "Invalid credentials" });

// //     const token = jwt.sign(
// //       { id: admin.id, email: admin.email, role: "admin" },
// //       process.env.JWT_SECRET,
// //       { expiresIn: "1d" }
// //     );

// //     // 🔥 AUDIT LOG
// //     logAdminAction({
// //       adminId: admin.id,
// //       action: "login",
// //       description: "Admin logged in",
// //       req
// //     });

// //     res.json({
// //       token,
// //       admin: { id: admin.id, name: admin.name, email: admin.email }
// //     });
// //   });
// // });



// router.post("/login", (req, res) => {
//   const { email, password } = req.body;

//   db.query("SELECT * FROM admins WHERE email=?", [email], async (err, rows) => {
//     if (rows.length === 0)
//       return res.status(401).json({ message: "Invalid credentials" });

//     const admin = rows[0];
//     const match = await bcrypt.compare(password, admin.password);
//     if (!match)
//       return res.status(401).json({ message: "Invalid credentials" });

//     const token = jwt.sign(
//       { id: admin.id, role: "admin" },
//       process.env.JWT_SECRET,
//       { expiresIn: "1d" }
//     );

//     // 🔥 AUDIT LOGIN
//     db.query(
//       `INSERT INTO admin_audit_logs
//        (admin_id, entity, action, description, ip_address)
//        VALUES (?, 'admin', 'login', 'Admin logged in', ?)`,
//       [admin.id, req.ip]
//     );

//     res.json({ token });
//   });
// });










// /* =====================
//    FORGOT PASSWORD
// ===================== */
// router.post("/forgot-password", async (req, res) => {
//   const { email } = req.body;
//   if (!email)
//     return res.status(400).json({ message: "Email required" });

//   db.query("SELECT * FROM admins WHERE email=?", [email], async (err, rows) => {
//     if (err) return res.status(500).json({ message: "DB error" });
//     if (rows.length === 0)
//       return res.status(404).json({ message: "Admin not found" });

//     const token = crypto.randomBytes(32).toString("hex");
//     const expiry = new Date(Date.now() + 15 * 60 * 1000)
//       .toISOString()
//       .slice(0, 19)
//       .replace("T", " ");

//     await db
//       .promise()
//       .query(
//         "UPDATE admins SET reset_token=?, reset_token_expiry=? WHERE id=?",
//         [token, expiry, rows[0].id]
//       );

//     const resetLink = `${process.env.FRONTEND_URL}/admin-reset-password/${token}`;

//     try {
//       await sendEmail({
//         to: email,
//         subject: "Messato Admin Password Reset",
//         html: `
//           <h3>Password Reset</h3>
//           <p>Click below to reset password:</p>
//           <a href="${resetLink}">${resetLink}</a>
//           <p>Valid for 15 minutes</p>
//         `
//       });

//       logAdminAction({
//         adminId: rows[0].id,
//         action: "forgot_password",
//         description: "Requested password reset",
//         req
//       });

//       res.json({ message: "Reset link sent to email" });
//     } catch {
//       res.status(500).json({ message: "Email sending failed" });
//     }
//   });
// });

// /* =====================
//    RESET PASSWORD
// ===================== */
// router.post("/reset-password/:token", async (req, res) => {
//   const { token } = req.params;
//   const { password } = req.body;

//   if (!password || password.length < 6)
//     return res.status(400).json({ message: "Password min 6 chars" });

//   db.query(
//     "SELECT * FROM admins WHERE reset_token=? AND reset_token_expiry > NOW()",
//     [token],
//     async (err, rows) => {
//       if (err) return res.status(500).json({ message: "DB error" });
//       if (rows.length === 0)
//         return res.status(400).json({ message: "Invalid or expired link" });

//       const hashed = await bcrypt.hash(password, 10);

//       await db
//         .promise()
//         .query(
//           "UPDATE admins SET password=?, reset_token=NULL, reset_token_expiry=NULL WHERE id=?",
//           [hashed, rows[0].id]
//         );

//       logAdminAction({
//         adminId: rows[0].id,
//         action: "reset_password",
//         description: "Password updated",
//         req
//       });

//       res.json({ message: "Password updated successfully" });
//     }
//   );
// });

// /* =====================
//    ADMIN LOGOUT
// ===================== */
// router.post("/logout", (req, res) => {
//   const auth =
//     req.headers.authorization ||
//     req.headers.Authorization ||
//     "";

//   if (auth.startsWith("Bearer ")) {
//     try {
//       const token = auth.split(" ")[1];
//       const decoded = jwt.verify(token, process.env.JWT_SECRET);

//       logAdminAction({
//         adminId: decoded.id,
//         action: "logout",
//         description: "Admin logged out",
//         req
//       });
//     } catch {}
//   }

//   res.json({ message: "Logged out" });
// });

// module.exports = router;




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
