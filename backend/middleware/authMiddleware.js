const jwt = require("jsonwebtoken");

/**
 * 🔐 Hybrid Auth Middleware
 * - Checks SESSION first (browser login)
 * - Falls back to JWT (API / mobile)
 * - Supports role-based protection
 *
 * Usage:
 *   verifyUser()
 *   verifyUser("admin")
 *   verifyUser(["admin", "vendor"])
 *   verifyUser("user")
 *   verifyUser("vendor")
 * Usage:
 *   verifyUser()                 → any authenticated user
 *   verifyUser("admin")          → only admin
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
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];

      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // ✅ FLEXIBLE PAYLOAD SUPPORT
        const userId = decoded.id || decoded.userId || decoded._id;
        const role = decoded.role || "user"; // default role

        if (!userId) {
          return res.status(401).json({
            message: "Invalid token payload",
          });
        }

        if (roles.length && !roles.includes(role)) {
          return res.status(403).json({
            message: "Access denied",
          });
        }

        req.user = {
          id: userId,
          role,
          authType: "jwt",
        };

        return next();
      } catch (err) {
        return res.status(401).json({
          message: "Invalid or expired token",
        });
      }
    }

    /* =========================
       🔐 2️⃣ SESSION AUTH (FALLBACK)
    ========================= */
    if (req.session && req.session.user) {
      const { id, role } = req.session.user;

      if (roles.length && !roles.includes(role)) {
        return res.status(403).json({
          message: "Access denied",
        });
      }

      req.user = {
        id,
        role,
        authType: "session",
      };

      return next();
    }

    /* =========================
       ❌ NOT AUTHENTICATED
    ========================= */
    return res.status(401).json({
      message: "Not authenticated",
    });
  };
};

module.exports = { verifyUser };
