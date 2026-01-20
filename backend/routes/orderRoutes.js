const express = require("express");
const router = express.Router();

// 🔹 import DB connection (adjust path if needed)
const mysql = require("mysql2/promise");
const { URL } = require("url");

// 🔹 load env
require("dotenv").config();

// 🔹 DB setup (same DB     as server.js)
const dbUrl = new URL(process.env.MYSQL_SERVICE_URL);

const db = mysql.createPool({
  host: dbUrl.hostname,
  port: dbUrl.port,
  user: dbUrl.username,
  password: dbUrl.password,
  database: dbUrl.pathname.replace("/", ""),
  ssl: { rejectUnauthorized: false },
});

// 🔴 DEBUG (LIKE authRoutes)
console.log("orderRoutes loaded");
// console.log("SESSION USER:", req.session.user);

// ============================
// GET MY ORDERS
// ============================
router.get("/my-orders", async (req, res) => {
  try {
    const userId = req.session.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const [orders] = await db.query(
      "SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC",
      [userId]
    );

    res.json(orders);
  } catch (err) {
    console.error("Get orders error:", err);
    res.status(500).json({ message: "Server error" });
  }
});
// ============================
// PLACE ORDER
// ============================
router.post("/place", async (req, res) => {
  try {
    const userId = req.session.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { cart, total_amount } = req.body;

    if (!cart || cart.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    // 🔴 Get vendor_id from cart
    const vendor_id = cart.find(item => item.vendor_id)?.vendor_id;

    if (!vendor_id) {
      return res
        .status(400)
        .json({ message: "Vendor not found for cart items" });
    }

    // ✅ Save order
    const [result] = await db.query(
      `INSERT INTO orders 
       (user_id, vendor_id, total_amount, payment_status, status)
       VALUES (?, ?, ?, 'pending', 'pending')`,
      [userId, vendor_id, total_amount]
    );

    res.json({
      message: "Order placed",
      order_id: result.insertId,
    });

  } catch (err) {
    console.error("Place order error:", err);
    res.status(500).json({ message: "Unable to place order" });
  }
});


// ============================
// CANCEL ORDER
// ============================
router.put("/cancel/:id", async (req, res) => {
  try {
    const userId = req.session.user?.id;
    const { id } = req.params;
    const { cancel_reason } = req.body;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const [result] = await db.query(
      `UPDATE orders
       SET status = 'cancelled',
           cancel_reason = ?
       WHERE id = ? AND user_id = ? AND status = 'pending'`,
      [cancel_reason || "User cancelled", id, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(400).json({ message: "Cannot cancel order" });
    }

    res.json({ message: "Order cancelled successfully" });
  } catch (err) {
    console.error("Cancel order error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
