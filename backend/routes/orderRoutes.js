const express = require("express");
const router = express.Router();
const mysql = require("mysql2/promise");
const { URL } = require("url");
require("dotenv").config();

const { verifyUser } = require("../middleware/authMiddleware");

/* =========================
   DB CONNECTION
========================= */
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

/* =========================
   GET MY ORDERS
========================= */
router.get("/my-orders", verifyUser(), async (req, res) => {
  try {
    const userId = req.user.id;

    const [orders] = await db.query(
      `SELECT *
       FROM orders
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [userId]
    );

    res.json(orders);
  } catch (err) {
    console.error("Get orders error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* =========================
   PLACE ORDER
========================= */
router.post("/place", verifyUser("user"), async (req, res) => {
  try {
    const userId = req.user.id;
    const { cart, total_amount } = req.body;

    if (!cart || cart.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    const vendor_id = cart[0]?.vendor_id;
    if (!vendor_id) {
      return res.status(400).json({ message: "Vendor not found" });
    }

    const address = "Nagpur";
    const meal_time = "Lunch";
    const order_date = new Date();

    // 1️⃣ Create order
    const [orderResult] = await db.query(
      `INSERT INTO orders
       (user_id, vendor_id, total_amount, address, meal_time, order_date, payment_status, status)
       VALUES (?, ?, ?, ?, ?, ?, 'Pending', 'Pending')`,
      [userId, vendor_id, total_amount, address, meal_time, order_date]
    );

    const orderId = orderResult.insertId;

    // 2️⃣ Insert order items
    const orderItems = cart.map(item => [
      orderId,
      item.id,       // menu_id
      item.quantity,
      item.price
    ]);

    await db.query(
      `INSERT INTO order_items (order_id, menu_id, quantity, price)
       VALUES ?`,
      [orderItems]
    );

    res.status(201).json({
      message: "Order placed successfully",
      order_id: orderId,
    });

  } catch (err) {
    console.error("Place order error:", err);
    res.status(500).json({ message: "Unable to place order" });
  }
});

/* =========================
   PAYMENT SUCCESS
========================= */
router.post("/payment-success", verifyUser(), async (req, res) => {
  try {
    const { order_id, razorpay_payment_id } = req.body;

    await db.query(
      `UPDATE orders
       SET payment_status = 'Paid',
           status = 'Preparing',
           razorpay_payment_id = ?
       WHERE id = ?`,
      [razorpay_payment_id, order_id]
    );

    res.json({ message: "Payment updated successfully" });
  } catch (err) {
    console.error("Payment update failed:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* =========================
   CANCEL ORDER
========================= */
router.put("/cancel/:id", verifyUser("user"), async (req, res) => {
  try {
    const userId = req.user.id;
    const orderId = req.params.id;
    const { cancel_reason } = req.body;

    const [[order]] = await db.query(
      `SELECT status FROM orders WHERE id = ? AND user_id = ?`,
      [orderId, userId]
    );

    if (!order) {
      return res.status(403).json({
        message: "You are not allowed to cancel this order"
      });
    }

    if (["Delivered", "Cancelled"].includes(order.status)) {
      return res.status(400).json({
        message: "Order cannot be cancelled now"
      });
    }

    await db.query(
      `UPDATE orders
       SET status = 'Cancelled',
           cancel_reason = ?
       WHERE id = ?`,
      [cancel_reason || "User cancelled order", orderId]
    );

    res.json({ message: "Order cancelled successfully" });

  } catch (err) {
    console.error("Cancel order error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* =========================
   GET ORDER DETAILS BY ID
========================= */
router.get("/:id", verifyUser(), async (req, res) => {
  try {
    const orderId = req.params.id;
    const userId = req.user.id;

    const [orders] = await db.query(
      `SELECT
         o.id,
         o.status,
         o.payment_status,
         o.total_amount,
         o.meal_time,
         o.address,
         v.shop_name AS vendor_name
       FROM orders o
       JOIN vendors v ON o.vendor_id = v.vendor_id
       WHERE o.id = ? AND o.user_id = ?`,
      [orderId, userId]
    );

    if (orders.length === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    const order = orders[0];

    const [items] = await db.query(
      `SELECT menu_id, quantity, price
       FROM order_items
       WHERE order_id = ?`,
      [orderId]
    );

    order.items = items;

    res.json(order);
  } catch (err) {
    console.error("Order details error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
