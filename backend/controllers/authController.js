const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// 🔹 USER SIGNUP
exports.signup = (req, res) => {
  const { name, email, password, user_number } = req.body;

  if (!name || !email || !password || !user_number) {
    return res.status(400).json({ message: "All fields required" });
  }

  db.query(
    "SELECT id FROM users WHERE email = ?",
    [email],
    async (err, results) => {
      if (err) return res.status(500).json({ message: "Database error" });

      if (results.length > 0) {
        return res.status(400).json({ message: "User already exists" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      db.query(
        "INSERT INTO users (name, email, password, role, user_number) VALUES (?, ?, ?, ?, ?)",
        [name, email, hashedPassword, "user", user_number],
        (err, result) => {
          if (err) return res.status(500).json({ message: "Insert failed" });

          res.status(201).json({
            message: "Signup successful",
            userId: result.insertId
          });
        }
      );
    }
  );
};

// 🔹 USER LOGIN
exports.login = (req, res) => {
  const { email, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    async (err, results) => {
      if (err) return res.status(500).json({ message: "Database error" });

      if (results.length === 0) {
        return res.status(401).json({ message: "User not found" });
      }

      const user = results[0];
      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return res.status(401).json({ message: "Wrong password" });
      }

      req.session.userId = user.id;
      req.session.role = user.role;

      const token = jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
      );

      res.json({
        message: "Login successful",
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    }
  );
};

exports.authCheck = (req, res) => {
  if (req.session?.userId) {
    return res.json({ authenticated: true, role: req.session.role });
  }
  res.status(401).json({ authenticated: false });
};

exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("messato_sid");
    res.json({ success: true });
  });
};
