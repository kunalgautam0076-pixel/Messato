const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// 🔹 USER SIGNUP
exports.signup = (req, res) => {
  const { name, email, password, user_number } = req.body;

  if (!name || !email || !password || !user_number) {
    return res.status(400).json({ message: "All fields required" });
  }

  // ✅ MYSQL: use db.query
  db.query(
    "SELECT id FROM users WHERE email = ?",
    [email],
    async (err, results) => {
      if (err) {
        console.error("SELECT ERROR:", err);
        return res.status(500).json({ message: "Database error" });
      }

      if (results.length > 0) {
        return res.status(400).json({ message: "User already exists" });
      }

      try {
        const hashedPassword = await bcrypt.hash(password, 10);

        db.query(
          "INSERT INTO users (name, email, password, role, user_number) VALUES (?, ?, ?, ?, ?)",
          [name, email, hashedPassword, "user", user_number],
          (err, result) => {
            if (err) {
              console.error("INSERT ERROR:", err);
              return res.status(500).json({ message: "Insert failed" });
            }

            res.status(201).json({
              message: "Signup successful",
              userId: result.insertId // ✅ MYSQL WAY
            });
          }
        );
      } catch (error) {
        res.status(500).json({ message: "Password hash error" });
      }
    }
  );
};
// 🔹 USER LOGIN
exports.login = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Email and password required"
    });
  }

  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    async (err, results) => {
      if (err) {
        console.error("LOGIN ERROR:", err);
        return res.status(500).json({ message: "Database error" });
      }

      if (results.length === 0) {
        return res.status(401).json({
          message: "User not found"
        });
      }

      const user = results[0]; // ✅ MySQL returns array

      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return res.status(401).json({
          message: "Wrong password"
        });
      }
      req.session.user = {
    id: user.id,
    email: user.email
  };
req.session.userId = user.id;
      req.session.role = user.role;

      console.log("✅ USER SESSION:", req.session);
      // 🔐 OPTIONAL JWT (recommended)
      const token = jwt.sign(
        {
          id: user.id,
          email: user.email,
          role: user.role
        },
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
          user_number: user.user_number,
          role: user.role
        }
      });
    }
  );
};


// 🔹 VENDOR SIGNUP (ADD THIS)
// 🔹 VENDOR SIGNUP
exports.vendorSignup = (req, res) => {
  const {
    shopName,
    ownerName,
    email,
    phone,
    location,
    password
  } = req.body;

  if (!shopName || !ownerName || !email || !phone || !location || !password) {
    return res.status(400).json({
      message: "All fields required"
    });
  }

  // check vendor exists
  db.query(
    "SELECT id FROM vendors WHERE email = ?",
    [email],
    async (err, results) => {
      if (err) {
        console.error("VENDOR SELECT ERROR:", err);
        return res.status(500).json({ message: "Database error" });
      }

      if (results.length > 0) {
        return res.status(400).json({
          message: "Vendor already exists"
        });
      }

      try {
        const hashedPassword = await bcrypt.hash(password, 10);

        db.query(
          `INSERT INTO vendors
           (shop_name, owner_name, email, phone, location, password, status)
           VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
          [
            shopName,
            ownerName,
            email,
            phone,
            location,
            hashedPassword
          ],
          (err, result) => {
            if (err) {
              console.error("VENDOR INSERT ERROR:", err);
              return res.status(500).json({ message: "Insert failed" });
            }

            res.status(201).json({
              message: "Vendor registered successfully",
              vendorId: result.insertId
            });
          }
        );
      } catch (error) {
        res.status(500).json({ message: "Password hash error" });
      }
    }
  );
};

// 🔹 VENDOR LOGIN (ADD THIS)
// 🔹 VENDOR LOGIN
exports.vendorLogin = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Email and password required"
    });
  }

  db.query(
    "SELECT * FROM vendors WHERE email = ?",
    [email],
    async (err, results) => {
      if (err) {
        console.error("VENDOR LOGIN ERROR:", err);
        return res.status(500).json({ message: "Database error" });
      }

      if (results.length === 0) {
        return res.status(404).json({
          message: "Vendor not found"
        });
      }

      const vendor = results[0];

      const isMatch = await bcrypt.compare(password, vendor.password);

      if (!isMatch) {
        return res.status(401).json({
          message: "Wrong password"
        });
      }
req.session.userId = vendor.id;
    req.session.role = "vendor";

    console.log("✅ VENDOR SESSION CREATED:", req.session);
      // 🔐 JWT for vendor
      const token = jwt.sign(
        {
          id: vendor.id,
          email: vendor.email,
          role: "vendor"
        },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
      );

      res.json({
        message: "Login successful",
        token,
        vendor: {
          id: vendor.id,
          shopName: vendor.shop_name,
          ownerName: vendor.owner_name,
          email: vendor.email,
          phone: vendor.phone,
          location: vendor.location,
          status: vendor.status
        }
      });
    }
  );
};

exports.authCheck = (req, res) => {
  if (req.session && req.session.userId) {
    return res.json({
      authenticated: true,
      role: req.session.role
    });
  }
  res.status(401).json({ authenticated: false });
};

exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("messato_sid");
    res.json({ success: true });
  });
};
