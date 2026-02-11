const express = require("express");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const mysql = require("mysql2/promise");
const router = express.Router();

require("dotenv").config();

/* ============================
   DATABASE CONNECTION
============================ */
const db = mysql.createPool({
  uri: process.env.MYSQL_SERVICE_URL,
  ssl: { rejectUnauthorized: false },
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

/* ============================
   RAZORPAY INSTANCE
============================ */
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

/* ============================
   CREATE RAZORPAY ORDER
============================ */
router.post("/create-order", async (req, res) => {
  try {
    const { amount, order_id } = req.body;

    if (!order_id || !amount) {
      return res.status(400).json({
        message: "Order ID and amount are required",
      });
    }

    // Check order
    const [rows] = await db.query(
      "SELECT payment_status FROM orders WHERE id = ?",
      [order_id]
    );

    if (!rows.length) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (rows[0].payment_status === "Paid") {
      return res.status(400).json({
        message: "Payment already completed",
      });
    }

    const amountInPaise = Number(amount) * 100;

    if (!amountInPaise || amountInPaise < 100) {
      return res.status(400).json({
        message: "Amount must be at least ₹1",
      });
    }

    const razorpayOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `order_rcpt_${order_id}`,
    });

    res.json({
      razorpayOrderId: razorpayOrder.id,
      key: process.env.RAZORPAY_KEY_ID,
    });

  } catch (err) {
    console.error("Create Razorpay order error:", err);
    res.status(500).json({
      message: "Payment order creation failed",
    });
  }
});

/* ============================
   VERIFY PAYMENT
============================ */
router.post("/verify", async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      order_id,
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature ||
      !order_id
    ) {
      return res.status(400).json({
        message: "Invalid payment data",
      });
    }

    // Verify signature
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({
        message: "Payment verification failed",
      });
    }

    // Prevent duplicate payment
    const [existingPayment] = await db.query(
      "SELECT id FROM payments WHERE order_id = ?",
      [order_id]
    );

    if (existingPayment.length > 0) {
      return res.json({
        message: "Payment already recorded",
      });
    }

    // Get order details
    const [orderRows] = await db.query(
      "SELECT * FROM orders WHERE id = ?",
      [order_id]
    );

    if (!orderRows.length) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    const order = orderRows[0];

    // Platform fee (10%)
    const platform_fee = order.total_amount * 0.10;
    const vendor_earning = order.total_amount - platform_fee;

    // Insert into payments table
    await db.query(
      `
      INSERT INTO payments (
        order_id,
        vendor_id,
        user_id,
        customer_name,
        amount,
        platform_fee,
        vendor_earning,
        payment_method,
        payment_status,
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        paid_at,
        order_time
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?)
      `,
      [
        order.id,
        order.vendor_id,
        order.user_id,
        order.customer_name,
        order.total_amount,
        platform_fee,
        vendor_earning,
        "Razorpay",
        "Paid",
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        order.created_at,
      ]
    );

    // Update order
    await db.query(
      `
      UPDATE orders
      SET 
        payment_status = 'Paid',
        status = 'Preparing',
        razorpay_payment_id = ?
      WHERE id = ?
      `,
      [razorpay_payment_id, order_id]
    );

    res.json({
      message: "Payment verified and stored successfully",
    });

  } catch (err) {
    console.error("Payment verification error:", err);
    res.status(500).json({
      message: "Payment verification error",
    });
  }
});

/* ============================
   UPDATE PAYMENT METHOD (COD / UPI)
============================ */
router.put("/update-method/:orderId", async (req, res) => {
  try {
    const { orderId } = req.params;
    const { payment_method } = req.body;

    if (!["COD", "UPI"].includes(payment_method)) {
      return res.status(400).json({
        message: "Invalid payment method",
      });
    }

    const payment_status =
      payment_method === "COD" ? "Pending" : "Paid";

    const status = "Preparing";

    const [result] = await db.query(
      `
      UPDATE orders
      SET 
        payment_method = ?,
        payment_status = ?,
        status = ?
      WHERE id = ?
      `,
      [payment_method, payment_status, status, orderId]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.json({
      success: true,
      message: `Order placed successfully with ${payment_method}`,
    });

  } catch (err) {
    console.error("Update payment method error:", err);
    res.status(500).json({
      message: "Unable to update payment method",
    });
  }
});

module.exports = router;
