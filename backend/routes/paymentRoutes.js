const express = require("express");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const mysql = require("mysql2/promise");
const router = express.Router();

require("dotenv").config();

/* 🔥 DEBUG (DO NOT REMOVE NOW) */
console.log("🔑 RAZORPAY KEY ID:", process.env.RAZORPAY_KEY_ID);
console.log("🔑 RAZORPAY KEY SECRET:", process.env.RAZORPAY_KEY_SECRET);

// ============================
// DATABASE CONNECTION
// ============================
const db = mysql.createPool({
  uri: process.env.MYSQL_SERVICE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// ============================
// RAZORPAY INSTANCE
// ============================
if (
  !process.env.RAZORPAY_KEY_ID ||
  !process.env.RAZORPAY_KEY_SECRET
) {
  console.error("❌ Razorpay keys are missing in .env");
}

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// ============================
// CREATE RAZORPAY ORDER
// ============================
router.post("/create-order", async (req, res) => {
  try {
    const { amount, order_id } = req.body;

    if (!order_id || !amount) {
      return res.status(400).json({
        message: "Order ID and amount are required",
      });
    }

    // 🔒 CHECK ORDER & PAYMENT STATUS
    const [rows] = await db.promise().query(
      "SELECT payment_status FROM orders WHERE id = ?",
      [order_id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    if (rows[0].payment_status === "Paid") {
      return res.status(400).json({
        message: "Payment already completed for this order",
      });
    }

    // 🔥 SAFE AMOUNT (frontend already sends paise)
    let amountInPaise = Number(amount);
    if (amountInPaise < 100) {
      amountInPaise = amountInPaise * 100;
    }

    if (!amountInPaise || amountInPaise < 100) {
      return res.status(400).json({
        message: "Amount must be at least ₹1",
      });
    }

    // 🔥 CRITICAL LOG
    console.log("💰 Creating Razorpay order:", {
      order_id,
      amountInPaise,
    });

    const razorpayOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `order_rcpt_${order_id}`,
      payment_capture: 1,
    });

    res.json({
      razorpayOrderId: razorpayOrder.id,
      key: process.env.RAZORPAY_KEY_ID,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
    });
  } catch (err) {
    console.error("❌ Create Razorpay order error FULL:", err);

    res.status(500).json({
      message: "Payment order creation failed",
      error: err.message,
    });
  }
});

// ============================
// VERIFY PAYMENT
// ============================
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

    await db.promise().query(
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
      message: "Payment verified and order updated successfully",
    });
  } catch (err) {
    console.error("❌ Payment verification error:", err);
    res.status(500).json({
      message: "Payment verification error",
    });
  }
});

module.exports = router;
