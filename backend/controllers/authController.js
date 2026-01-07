const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.signup = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "All fields required" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const sql =
    "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)";

  db.run(sql, [name, email, hashedPassword, "user"], function (err) {
    if (err) {
      return res.status(400).json({ message: "User already exists" });
    }

   res.status(201).json({
      message: "Signup successful",
      userId: this.lastID
    });
  });
};
