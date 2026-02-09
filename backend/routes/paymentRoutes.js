const express = require("express");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const mysql = require("mysql2/promise");
const { URL } = require("url");
const router = express.Router();
require("dotenv").config();

/* 🔥 AUTO BILL IMPORT */
const { generateBillAuto } = require("../controllers/billController");

/* ============================
   DATABASE CONNECTION
============================ */
const dbUrl = new URL(process.env.MYSQL_SERVICE_URL);

const db = mysql.createPool({
  host: dbUrl.hostname,
  port: dbUrl.port,
  user: dbUrl.username,
  password: dbUrl.password,
  database: dbUrl.pathname.replace("/", ""),
  ssl: { rejectUnauthorized: false },
  waitForConnections: true,
  connectionLimit: 10,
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

    console.log("🟡 Create order hit:", order_id);

    if (!order_id || !amount) {
      return res.status(400).json({
        message: "Order ID and amount are required",
      });
    }

    const [rows] = await db.query(
      "SELECT payment_status FROM orders WHERE id = ?",
      [order_id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (rows[0].payment_status === "Paid") {
      return res.status(400).json({
        message: "Payment already completed for this order",
      });
    }

    const amountInPaise = Math.round(Number(amount) * 100);

    if (isNaN(amountInPaise) || amountInPaise < 100) {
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
    console.error("❌ Create Razorpay order error:", err);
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

    console.log("🔥 VERIFY HIT FOR ORDER:", order_id);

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

    /* ✅ UPDATE ORDER */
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

    console.log("✅ Order marked as Paid");

    /* 🔥 AUTO GENERATE BILL */
    await generateBillAuto(order_id);

    console.log("✅ Bill generation function completed");

    res.json({
      message: "Payment verified, order updated & bill generated successfully",
    });

  } catch (err) {
    console.error("❌ Payment verification error:", err);
    res.status(500).json({
      message: "Payment verification error",
    });
  }
});

/* ============================
   UPDATE PAYMENT METHOD
============================ */
router.put("/update-method/:orderId", async (req, res) => {
  try {
    const { orderId } = req.params;
    const { payment_method } = req.body;

    console.log("🟢 Update method:", orderId, payment_method);

    if (!["COD", "UPI"].includes(payment_method)) {
      return res.status(400).json({
        message: "Invalid payment method",
      });
    }

    const payment_status =
      payment_method === "COD" ? "Pending" : "Paid";

    await db.query(
      `
      UPDATE orders
      SET 
        payment_method = ?,
        payment_status = ?,
        status = 'Preparing'
      WHERE id = ?
      `,
      [payment_method, payment_status, orderId]
    );

    /* 🔥 IF UPI -> GENERATE BILL */
    if (payment_method === "UPI") {
      console.log("🔥 Generating bill for UPI");
      await generateBillAuto(orderId);
      console.log("✅ Bill generated for UPI");
    }

    res.json({
      success: true,
      message: `Order placed successfully with ${payment_method}`,
    });

  } catch (err) {
    console.error("❌ Update payment method error:", err);
    res.status(500).json({
      message: "Unable to update payment method",
    });
  }
});

module.exports = router;
