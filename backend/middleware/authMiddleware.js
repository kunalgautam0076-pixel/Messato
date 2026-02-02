// const jwt = require("jsonwebtoken");

// /**
//  * 🔐 JWT Auth Middleware (HARDENED)
//  * - JWT only (no session)
//  * - Case-insensitive header handling
//  * - Role-based access
//  *
//  * Usage:
//  *   verifyUser()
//  *   verifyUser("admin")
//  *   verifyUser(["admin", "vendor"])
//  */
// const verifyUser = (roles = []) => {
//   if (typeof roles === "string") {
//     roles = [roles];
//   }

//   return (req, res, next) => {
//     // 🔥 Handle header safely (case-insensitive)
//     const authHeader =
//       req.headers.authorization ||
//       req.headers.Authorization ||
//       "";

//     // 🔍 DEBUG (KEEP THIS UNTIL ISSUE IS GONE)
//     console.log("AUTH HEADER RAW:", authHeader);

//     if (!authHeader) {
//       return res.status(401).json({
//         message: "Authorization header missing"
//       });
//     }

//     // 🔥 Normalize "Bearer <token>"
//     const parts = authHeader.split(" ").filter(Boolean);

//     if (parts.length !== 2 || parts[0] !== "Bearer") {
//       return res.status(401).json({
//         message: "Invalid authorization format"
//       });
//     }

//     const token = parts[1];

//     if (!process.env.JWT_SECRET) {
//       console.error("❌ JWT_SECRET not set");
//       return res.status(500).json({
//         message: "Server configuration error"
//       });
//     }

//     try {
//       const decoded = jwt.verify(token, process.env.JWT_SECRET);

//       // 🔥 Support both payload styles
//       const userId = decoded.userId || decoded.id;

//       if (!userId) {
//         return res.status(401).json({
//           message: "Invalid token payload"
//         });
//       }

//       if (roles.length && !roles.includes(decoded.role)) {
//         return res.status(403).json({
//           message: "Access denied (role)"
//         });
//       }

//       req.user = {
//         id: userId,
//         role: decoded.role
//       };

//       next();
//     } catch (err) {
//       console.error("JWT VERIFY ERROR:", err.message);
//       return res.status(401).json({
//         message: "Invalid or expired token"
//       });
//     }
//   };
// };

// module.exports = { verifyUser };


const jwt = require("jsonwebtoken");

/**
 * 🔐 Auth Middleware (JWT-first, Session optional)
 *
 * 🔐 JWT Auth Middleware (FINAL & CLEAN)
 * Usage:
 *   verifyUser()
 *   verifyUser("admin")
 *   verifyUser(["admin", "vendor"])
 *   verifyUser()                  // any logged-in user
 *   verifyUser("user")            // only user
 *   verifyUser("vendor")          // only vendor
 *   verifyUser(["admin","vendor"])
 */
const verifyUser = (roles = []) => {
  if (typeof roles === "string") roles = [roles];

  return (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        message: "Authorization header missing",
      });
    }

    // Expect: Bearer <token>
    const [type, token] = authHeader.split(" ");

    if (type !== "Bearer" || !token) {
      return res.status(401).json({
        message: "Invalid authorization format",
      });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // ✅ unified payload
      if (!decoded.id || !decoded.role) {
        return res.status(401).json({
          message: "Invalid token payload",
        });
      }

      if (roles.length && !roles.includes(decoded.role)) {
        return res.status(403).json({
          message: "Access denied",
        });
      }

      req.user = {
        id: decoded.id,
        role: decoded.role,
      };

      next();
    } catch (err) {
      console.error("JWT ERROR:", err.message);
      return res.status(401).json({
        message: "Invalid or expired token",
      });
    }
    /* =========================
       🔐 1️⃣ JWT AUTH (PRIMARY)
    ========================= */
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];

      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // role check
        if (roles.length && !roles.includes(decoded.role)) {
          return res.status(403).json({
            message: "Access denied (role mismatch)"
          });
        }

        // attach user
        req.user = {
          id: decoded.id,
          role: decoded.role,
          authType: "jwt"
        };

        return next();
      } catch (err) {
        return res.status(401).json({
          message: "Invalid or expired token"
        });
      }
    }

    /* =========================
       🔐 2️⃣ SESSION AUTH (OPTIONAL FALLBACK)
    ========================= */
    if (req.session && req.session.user) {
      if (roles.length && !roles.includes(req.session.user.role)) {
        return res.status(403).json({
          message: "Access denied (role mismatch)"
        });
      }

      req.user = {
        id: req.session.user.id,
        role: req.session.user.role,
        authType: "session"
      };

      return next();
    }

    /* =========================
       ❌ NOT AUTHENTICATED
    ========================= */
    return res.status(401).json({
      message: "Not authenticated"
    });
  };
};

module.exports = { verifyUser };
