const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

/* =================================================
   🔔 SSE CLIENTS (IN-MEMORY)
================================================= */
let sseClients = [];

// helper → send event to all admins
const sendSSE = (data) => {
  sseClients.forEach((client) => {
    client.res.write(`data: ${JSON.stringify(data)}\n\n`);
  });
};

// helper → insert notification + SSE
const createAdminNotification = (type, message) => {
  db.query(
    "INSERT INTO admin_notifications (type, message) VALUES (?,?)",
    [type, message],
    (err, result) => {
      if (err) {
        console.error("Notification error:", err);
        return;
      }

      sendSSE({
        id: result.insertId,
        type,
        message
      });
    }
  );
};

/* =================================================
   🔹 USER SIGNUP
================================================= */
const signup = (req, res) => {
  const { name, email, password, user_number } = req.body;

  if (!name || !email || !password || !user_number) {
    return res.status(400).json({ message: "All fields required" });
  }

  db.query(
    "SELECT id FROM users WHERE email = ?",
    [email],
    async (err, rows) => {
      if (err) return res.status(500).json({ message: "DB error" });
      if (rows.length > 0) {
        return res.status(400).json({ message: "User already exists" });
      }

      const hash = await bcrypt.hash(password, 10);

      db.query(
        "INSERT INTO users (name,email,password,role,user_number) VALUES (?,?,?,?,?)",
        [name, email, hash, "user", user_number],
        (err, result) => {
          if (err) return res.status(500).json({ message: "Insert failed" });

          createAdminNotification("user", `New user registered: ${name}`);

          res.status(201).json({
            message: "Signup successful",
            userId: result.insertId
          });
        }
      );
    }
  );
};

/* =================================================
   🔹 USER LOGIN
================================================= */
const login = (req, res) => {
  const { email, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE email=?",
    [email],
    async (err, rows) => {
      if (err || rows.length === 0) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const user = rows[0];
      const ok = await bcrypt.compare(password, user.password);
      if (!ok) return res.status(401).json({ message: "Wrong password" });

      const token = jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
      );

      res.json({ token, user });
    }
  );
};

/* =================================================
   🔹 VENDOR SIGNUP
================================================= */
const vendorSignup = (req, res) => {
  const { shopName, ownerName, email, phone, location, password } = req.body;

  db.query(
    "SELECT id FROM vendors WHERE email=?",
    [email],
    async (err, rows) => {
      if (rows.length > 0) {
        return res.status(400).json({ message: "Vendor exists" });
      }

      const hash = await bcrypt.hash(password, 10);

      db.query(
        `INSERT INTO vendors
         (shop_name,owner_name,email,phone,location,password,status)
         VALUES (?,?,?,?,?,?,'pending')`,
        [shopName, ownerName, email, phone, location, hash],
        (err, result) => {
          if (err) return res.status(500).json({ message: "Insert failed" });

          createAdminNotification(
            "vendor",
            `New vendor signup: ${shopName}`
          );

          res.json({ success: true, vendorId: result.insertId });
        }
      );
    }
  );
};

/* =================================================
   🔹 VENDOR LOGIN
================================================= */
const vendorLogin = (req, res) => {
  const { email, password } = req.body;

  db.query(
    "SELECT * FROM vendors WHERE email=?",
    [email],
    async (err, rows) => {
      if (err || rows.length === 0) {
        return res.status(401).json({ message: "Vendor not found" });
      }

      const vendor = rows[0];
      const ok = await bcrypt.compare(password, vendor.password);
      if (!ok) return res.status(401).json({ message: "Wrong password" });

      const token = jwt.sign(
        { id: vendor.id, role: "vendor" },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
      );

      res.json({ token, vendor });
    }
  );
};

/* =================================================
   🔴 BLOCK / UNBLOCK USER
================================================= */
const updateUserStatus = (req, res) => {
  const { id } = req.params;
  const { status, reason } = req.body;

  if (status === "blocked") {
    db.query(
      "UPDATE users SET status=?, block_reason=? WHERE id=?",
      [status, reason, id],
      () => {
        createAdminNotification(
          "user",
          `User blocked (ID: ${id}) – ${reason}`
        );
        res.json({ success: true });
      }
    );
  } else {
    db.query(
      "UPDATE users SET status='active', block_reason=NULL WHERE id=?",
      [id],
      () => res.json({ success: true })
    );
  }
};

/* =================================================
   🔔 NOTIFICATIONS APIs
================================================= */
const getNotifications = (req, res) => {
  db.query(
    "SELECT * FROM admin_notifications ORDER BY created_at DESC LIMIT 20",
    (err, rows) => res.json(rows)
  );
};

const getNotificationCount = (req, res) => {
  db.query(
    "SELECT COUNT(*) AS count FROM admin_notifications WHERE is_read=0",
    (err, rows) => res.json(rows[0])
  );
};

const markNotificationRead = (req, res) => {
  const { id } = req.params;
  db.query(
    "UPDATE admin_notifications SET is_read=1 WHERE id=?",
    [id],
    () => res.json({ success: true })
  );
};

/* =================================================
   🔴 SSE CONNECTION (LIVE PUSH)
================================================= */
const notificationStream = (req, res) => {
  res.set({
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive"
  });

  res.flushHeaders();

  const clientId = Date.now();
  sseClients.push({ id: clientId, res });

  req.on("close", () => {
    sseClients = sseClients.filter((c) => c.id !== clientId);
  });
};

/* =================================================
   ✅ EXPORTS
================================================= */
module.exports = {
  signup,
  login,
  vendorSignup,
  vendorLogin,
  updateUserStatus,
  getNotifications,
  getNotificationCount,
  markNotificationRead,
  notificationStream
};
