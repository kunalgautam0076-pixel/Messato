const jwt = require("jsonwebtoken");

exports.verifyUser = (roles = []) => {
  // allow single role OR multiple roles
  if (typeof roles === "string") {
    roles = [roles];
  }

  return (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Authorization token missing"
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

      req.user = decoded;
      next();
    });
  };
};
