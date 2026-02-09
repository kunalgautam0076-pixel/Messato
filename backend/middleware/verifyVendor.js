const jwt = require("jsonwebtoken");

const verifyVendor = (req, res, next) => {
  // ✅ 1. SESSION AUTH (PRIMARY)
  if (req.session && req.session.vendor) {
    req.vendor = req.session.vendor;
    return next();
  }

  // ✅ 2. JWT AUTH (OPTIONAL / POSTMAN)
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ message: "Vendor not logged in" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.vendor = { id: decoded.id, role: decoded.role };
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid vendor token" });
  }
};

module.exports = verifyVendor;
