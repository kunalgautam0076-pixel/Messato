const jwt = require("jsonwebtoken");

/**
 * 🔐 Auth Middleware (JWT-first, Session optional)
 *
 * Usage:
 *   verifyUser()                  // any logged-in user
 *   verifyUser("user")            // only user
 *   verifyUser("vendor")          // only vendor
 *   verifyUser(["admin","vendor"])
 */
const verifyUser = (roles = []) => {
  // normalize roles to array
  if (typeof roles === "string") {
    roles = [roles];
  }

  return (req, res, next) => {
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
