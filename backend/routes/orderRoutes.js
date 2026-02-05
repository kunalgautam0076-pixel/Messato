// const express = require("express");

const express = require("express"); // 👈 MUST BE FIRST
const router = express.Router();

const mysql = require("mysql2/promise");
const { URL } = require("url");
require("dotenv").config();

const { verifyUser } = require("../middleware/authMiddleware");

// ============================
// 🔹 DB SETUP
// ============================
const dbUrl = new URL(process.env.MYSQL_SERVICE_URL);

const db = mysql.createPool({
  host: dbUrl.hostname,
  port: dbUrl.port,
  user: dbUrl.username,
  password: dbUrl.password,
  database: dbUrl.pathname.replace("/", ""),
  ssl: { rejectUnauthorized: false },
});

console.log("✅ orderRoutes loaded");

// ============================
// GET MY ORDERS
// ============================
router.get("/my-orders", verifyUser(), async (req, res) => {
  try {
    const userId = req.user.id;

    const [orders] = await db.query(
      `
      SELECT *
      FROM orders
      WHERE user_id = ?
      ORDER BY created_at DESC
      `,
      [userId]
    );

    res.json(orders);
  } catch (err) {
    console.error("Get orders error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ============================
// PLACE ORDER (❌ NO DB INSERT)
// ============================
router.post("/place", verifyUser("user"), async (req, res) => {
  try {
    const { cart, total_amount } = req.body;

    if (!cart || cart.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    const vendor_id = cart[0].vendor_id;
    if (!vendor_id) {
      return res.status(400).json({ message: "Vendor not found" });
    }

    // ❌ YAHAN KOI ORDER INSERT NAHI HOGA
    // 👉 Sirf frontend ko payment start karne dena hai

    res.json({
      message: "Proceed to payment",
      cart,
      vendor_id,
      total_amount,
    });
  } catch (err) {
    console.error("Place order error:", err);
    res.status(500).json({ message: "Unable to proceed" });
  }
});

// ============================
// PAYMENT SUCCESS (✅ ORDER CREATED HERE)
// ============================
router.post("/payment-success", verifyUser("user"), async (req, res) => {
  try {
    const userId = req.user.id;
    const { cart, total_amount, razorpay_payment_id } = req.body;

    if (!razorpay_payment_id) {
      return res.status(400).json({ message: "Payment not verified" });
    }

    if (!cart || cart.length === 0) {
      return res.status(400).json({ message: "Cart missing" });
    }

    const vendor_id = cart[0].vendor_id;
    if (!vendor_id) {
      return res.status(400).json({ message: "Vendor not found" });
    }

    // 1️⃣ CREATE ORDER (AFTER PAYMENT SUCCESS)
    const [orderResult] = await db.query(
      `
      INSERT INTO orders
      (user_id, vendor_id, total_amount, payment_status, status, razorpay_payment_id)
      VALUES (?, ?, ?, 'Paid', 'Preparing', ?)
      `,
      [userId, vendor_id, total_amount, razorpay_payment_id]
    );

    const orderId = orderResult.insertId;
    

    // 2️⃣ INSERT ORDER ITEMS
    const orderItems = cart.map(item => [
      orderId,
      item.id,
      item.quantity,
      item.price,
    ]);

    await db.query(
      `
      INSERT INTO order_items (order_id, menu_id, quantity, price)
      VALUES ?
      `,
      [orderItems]
    );

    res.status(201).json({
      message: "Payment successful, order created",
      order_id: orderId,
    });
  } catch (err) {
    console.error("Payment success error:", err);
    res.status(500).json({ message: "Order creation failed" });
  }
});

// ============================
// GET ORDER DETAILS BY ID
// ============================
router.get("/:id", verifyUser(), async (req, res) => {
  try {
    const orderId = req.params.id;
    const userId = req.user.id;

    const [orders] = await db.query(
      `
      SELECT 
        o.id,
        o.status,
        o.payment_status,
        o.total_amount,
        v.name AS vendor_name
      FROM orders o
      JOIN vendors v ON o.vendor_id = v.id
      WHERE o.id = ? AND o.user_id = ?
      `,
      [orderId, userId]
    );

    if (orders.length === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    const order = orders[0];

    const [items] = await db.query(
      `
      SELECT menu_id, quantity, price
      FROM order_items
      WHERE order_id = ?
      `,
      [orderId]
    );

    order.items = items;

    res.json(order);
  } catch (err) {
    console.error("Order fetch error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ============================
// CANCEL ORDER
// ============================
router.put("/cancel/:id", verifyUser("user"), async (req, res) => {
  try {
    const userId = req.user.id;
    const orderId = req.params.id;
    const { cancel_reason } = req.body;

    const [rows] = await db.query(
      `
      SELECT status
      FROM orders
      WHERE id = ? AND user_id = ?
      `,
      [orderId, userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (["Delivered", "Cancelled"].includes(rows[0].status)) {
      return res.status(400).json({
        message: "Order cannot be cancelled now",
      });
    }

    await db.query(
      `
      UPDATE orders
      SET status = 'Cancelled',
          cancel_reason = ?
      WHERE id = ?
      `,
      [cancel_reason || "User cancelled order", orderId]
    );

    res.json({ message: "Order cancelled successfully" });
  } catch (err) {
    console.error("Cancel order error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;


