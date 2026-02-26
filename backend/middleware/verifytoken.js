// const jwt = require("jsonwebtoken");

// const verifyToken = (req, res, next) => {
//   try {
//     const authHeader = req.headers.authorization;

//     /* ===============================
//        CHECK HEADER EXISTS
//     =============================== */
//     if (!authHeader) {
//       return res.status(401).json({ message: "No token provided" });
//     }

//     /* ===============================
//        CHECK BEARER FORMAT
//     =============================== */
//     if (!authHeader.startsWith("Bearer ")) {
//       return res.status(401).json({ message: "Invalid token format" });
//     }

//     const token = authHeader.split(" ")[1];

//     if (!token) {
//       return res.status(401).json({ message: "Token missing" });
//     }

//     /* ===============================
//        VERIFY JWT
//     =============================== */
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);

//     /* ===============================
//        ATTACH UNIVERSAL AUTH OBJECT
//     =============================== */
//     req.auth = {
//       id: decoded.id,
//       role: decoded.role,
//     };

//     /* ===============================
//        🔥 COMPATIBILITY FIX
//        (So old controllers using req.vendor
//         will not crash)
//     =============================== */
//     req.vendor = {
//       id: decoded.id,
//       role: decoded.role,
//     };

//     /* ===============================
//        SAFETY CHECK
//     =============================== */
//     if (!req.auth.id || !req.auth.role) {
//       return res.status(401).json({ message: "Invalid token payload" });
//     }

//     next();
//   } catch (err) {
//     console.error("JWT ERROR 👉", err.message);
//     return res.status(401).json({ message: "Invalid or expired token" });
//   }
// };

// module.exports = verifyToken;


const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader)
      return res.status(401).json({ message: "No token provided" });

    if (!authHeader.startsWith("Bearer "))
      return res.status(401).json({ message: "Invalid token format" });

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    /* ✅ UNIVERSAL OBJECT (new system) */
    req.auth = {
      id: decoded.id,
      role: decoded.role,
    };

    /* ✅ OLD SYSTEM SUPPORT (so req.user.id works everywhere) */
    req.user = {
      id: decoded.id,
      role: decoded.role,
    };

    /* ✅ vendor compatibility (your existing code uses this) */
    req.vendor = {
      id: decoded.id,
      role: decoded.role,
    };

    next();
  } catch (err) {
    console.error("JWT ERROR 👉", err.message);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

module.exports = verifyToken;