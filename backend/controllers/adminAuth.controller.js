// const jwt = require("jsonwebtoken");

// /* after password verification */

// const token = jwt.sign(
//   {
//     id: admin.id,
//     email: admin.email,
//     role: "admin",          // 🔥 THIS IS THE KEY
//   },
//   process.env.JWT_SECRET,   // 🔥 SAME SECRET AS verifyUser
//   { expiresIn: "1d" }
// );

// res.json({
//   success: true,
//   token,
// });
