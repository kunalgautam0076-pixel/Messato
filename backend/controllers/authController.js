// // const db = require("../config/db");
// const bcrypt = require("bcryptjs");
// const jwt = require("jsonwebtoken");

// // ============================
// // 🔹 USER SIGNUP
// // ============================
// exports.signup = (req, res) => {
//   const { name, email, password, user_number } = req.body;

//   if (!name || !email || !password || !user_number) {
//     return res.status(400).json({ message: "All fields required" });
//   }

//   db.query(
//     "SELECT id FROM users WHERE email = ?",
//     [email],
//     async (err, results) => {
//       if (err) {
//         console.error(err);
//         return res.status(500).json({ message: "Database error" });
//       }

//       if (results.length > 0) {
//         return res.status(400).json({ message: "User already exists" });
//       }

//       try {
//         const hashedPassword = await bcrypt.hash(password, 10);

//         db.query(
//           `INSERT INTO users 
//            (name, email, password, role, user_number) 
//            VALUES (?, ?, ?, ?, ?)`,
//           [name, email, hashedPassword, "user", user_number],
//           (err, result) => {
//             if (err) {
//               console.error(err);
//               return res.status(500).json({ message: "Insert failed" });
//             }

//             res.status(201).json({
//               message: "Signup successful",
//               userId: result.insertId,
//             });
//           }
//         );
//       } catch (err) {
//         console.error(err);
//         res.status(500).json({ message: "Signup failed" });
//       }
//     }
//   );
// };

// // ============================
// // 🔹 USER LOGIN (JWT ONLY)
// // ============================
// exports.login = (req, res) => {
//   const { email, password } = req.body;

//   db.query(
//     "SELECT * FROM users WHERE email = ?",
//     [email],
//     async (err, results) => {
//       if (err) {
//         console.error(err);
//         return res.status(500).json({ message: "Database error" });
//       }

//       if (results.length === 0) {
//         return res.status(401).json({ message: "Invalid email or password" });
//       }

//       const user = results[0];

//       const isMatch = await bcrypt.compare(password, user.password);
//       if (!isMatch) {
//         return res.status(401).json({ message: "Invalid email or password" });
//       }

//       if (!process.env.JWT_SECRET) {
//         console.error("JWT_SECRET missing");
//         return res.status(500).json({ message: "Server config error" });
//       }

//       // 🔥 JWT PAYLOAD (MATCHES verifyUser middleware)
//       const token = jwt.sign(
//         {
//           userId: user.id,
//           role: user.role,
//         },
//         process.env.JWT_SECRET,
//         { expiresIn: "1d" }
//       );

//       res.json({
//         message: "Login successful",
//         token,
//         user: {
//           id: user.id,
//           name: user.name,
//           email: user.email,
//           role: user.role,
//         },
//       });
//     }
//   );
// };

// // ============================
// // 🔹 AUTH CHECK (JWT)
// // ============================
// exports.authCheck = (req, res) => {
//   const authHeader = req.headers.authorization;

//   if (!authHeader || !authHeader.startsWith("Bearer ")) {
//     return res.status(401).json({ authenticated: false });
//   }

//   const token = authHeader.split(" ")[1];

//   try {
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     res.json({
//       authenticated: true,
//       role: decoded.role,
//       userId: decoded.userId,
//     });
//   } catch (err) {
//     res.status(401).json({ authenticated: false });
//   }
// };

// // ============================
// // 🔹 LOGOUT (FRONTEND HANDLED)
// // ============================
// exports.logout = (req, res) => {
//   // JWT logout = frontend deletes token
//   res.json({ success: true });
// };



const db = require("../config/db"); // ✅ UNCOMMENT / ADD THIS
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// ============================
/* =================================================
   🔹 USER SIGNUP
================================================= */
// ============================
exports.signup = async (req, res) => {
  try {
    const { name, email, password, user_number } = req.body;

    if (!name || !email || !password || !user_number) {
      return res.status(400).json({ message: "All fields required" });
    }

    const [existing] = await db.query(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );

    if (existing.length > 0) {
      return res.status(400).json({ message: "User already exists" });
    }

      try {
      const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      "INSERT INTO users (name, email, password, role, user_number) VALUES (?, ?, ?, ?, ?)",
      [name, email, hashedPassword, "user", user_number]
    );

    return res.status(201).json({
      message: "Signup successful",
      userId: result.insertId,
    });
  } catch (err) {
    console.error("❌ SIGNUP ERROR:", err);
    return res.status(500).json({ message: "Signup failed" });
  }
};

// ============================
/* =================================================
   🔹 USER LOGIN (JWT ONLY)
// ============================
================================================= */
exports.login = async (req, res) => {
  try {
    console.log("✅ USER LOGIN HIT:", req.body);

    const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password required" });
  }

  if (!process.env.JWT_SECRET) {
    console.error("❌ JWT_SECRET missing");
    return res.status(500).json({ message: "Server config error" });
  }

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const [rows] = await db.query(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );

    if (!results || rows.length === 0) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const user = rows[0];

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Wrong password" });
    }

    // ✅ SESSION
    req.session.user = {
      id: user.id,
      role: user.role,
    };

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,,
      },,
    });
  } catch (err) {
    console.error("❌ LOGIN ERROR:", err);
    return res.status(500).json({ message: "Login failed" });
  }
};

/* =================================================
   🔹 AUTH CHECK
================================================= */
// ============================
// 🔹 AUTH CHECK (JWT)
// ============================
exports.authCheck = (req, res) => {
  if (req.session?.user) {
    return res.json({
      authenticated: true,
      role: req.session.user.role,
    });
  }
  return res.status(401).json({ authenticated: false });
};

/* =================================================
   🔹 LOGOUT
================================================= */
// ============================
// 🔹 LOGOUT (JWT = frontend clears token)
// ============================
exports.logout = (req, res) => {
  res.json({ success: true });
};

