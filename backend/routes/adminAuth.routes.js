const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const admins = require("../models/admin.model");

exports.loginAdmin = async (req, res) => {
  const { email, password } = req.body;

  const admin = admins.find(a => a.email === email);
  if (!admin) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const match = await bcrypt.compare(password, admin.password);
  if (!match) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const token = jwt.sign(
    { id: admin.id, role: "admin" },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

  res.json({ token });
};
