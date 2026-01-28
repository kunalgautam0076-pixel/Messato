

// // const jwt = require("jsonwebtoken");

// // exports.verifyUser = (roles = []) => {
// //   if (typeof roles === "string") {
// //     roles = [roles];
// //   }

// //   return (req, res, next) => {
// //     const authHeader = req.headers.authorization;

// //     if (!authHeader || !authHeader.startsWith("Bearer ")) {
// //       return res.status(401).json({ message: "Token missing" });
// //     }

// //     const token = authHeader.split(" ")[1];

// //     jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
// //       if (err) {
// //         return res.status(403).json({ message: "Invalid token" });
// //       }

// //       if (roles.length && !roles.includes(decoded.role)) {
// //         return res.status(403).json({ message: "Access denied" });
// //       }

// //       req.user = decoded;
// //       next();
// //     });
// //   };
// // };





// const jwt = require("jsonwebtoken");

// /**
//  * 🔐 Hybrid Auth Middleware
//  * - Checks SESSION first (browser login)
//  * - Falls back to JWT (API / mobile)
//  * - Supports role-based protection
//  */
// exports.verifyUser = (roles = []) => {
//   if (typeof roles === "string") {
//     roles = [roles];
//   }

//   return (req, res, next) => {
   

//     if (req.session && req.session.userId) {
//       // role check (if required)
//       if (roles.length && !roles.includes(req.session.role)) {
//         return res.status(403).json({
//           message: "Access denied (role mismatch)"
//         });
//       }

//       // attach user info
//       req.user = {
//         id: req.session.userId,
//         role: req.session.role,
//         authType: "session"
//       };

//       return next();
//     }

//     /* =========================
//        🔐 2️⃣ JWT CHECK (FALLBACK)
//     ========================= */

//     const authHeader = req.headers.authorization;

//     if (!authHeader || !authHeader.startsWith("Bearer ")) {
//       return res.status(401).json({ message: "Token missing" });
//       return res.status(401).json({
//         message: "Not authenticated"
//       });
//     }

//     const token = authHeader.split(" ")[1];

//     jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
//       if (err) {
//         return res.status(403).json({ message: "Invalid token" });
//       }

//       // role check
//       if (roles.length && !roles.includes(decoded.role)) {
//         return res.status(403).json({ message: "Access denied" });
//       }

//       req.user = {
//         id: decoded.id,
//         role: decoded.role,
//         authType: "jwt"
//       };

//       next();
//     });
//   };
// };





const jwt = require("jsonwebtoken");

/**
 * 🔐 Hybrid Auth Middleware
 * - Checks SESSION first (browser login)
 * - Falls back to JWT (API / mobile)
 * - Supports role-based protection
 *
 * Usage:
 *   verifyUser()                → any authenticated user
 *   verifyUser("admin")         → only admin
 *   verifyUser(["admin","vendor"])
 */
const verifyUser = (roles = []) => {
  // normalize roles to array
  if (typeof roles === "string") {
    roles = [roles];
  }

  return (req, res, next) => {
    /* =========================
       🔐 1️⃣ SESSION CHECK
    ========================= */
    if (req.session && req.session.userId) {
      if (roles.length && !roles.includes(req.session.role)) {
        return res.status(403).json({
          message: "Access denied"
        });
      }

      req.user = {
        id: req.session.userId,
        role: req.session.role,
        authType: "session"
      };

      return next();
    }

    /* =========================
       🔐 2️⃣ JWT CHECK (FALLBACK)
    ========================= */
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Not authenticated"
      });
    }

    const token = authHeader.split(" ")[1];

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
      if (err) {
        return res.status(403).json({
          message: "Invalid or expired token"
        });
      }

      if (roles.length && !roles.includes(decoded.role)) {
        return res.status(403).json({
          message: "Access denied"
        });
      }

      req.user = {
        id: decoded.id,
        role: decoded.role,
        authType: "jwt"
      };

      next();
    });
  };
};

module.exports = { verifyUser };

