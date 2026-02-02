// const express = require("express");
// const Razorpay = require("razorpay");
// const crypto = require("crypto");
// const mysql = require("mysql2/promise");
// const router = express.Router();

// require("dotenv").config();

// // ============================
// // DATABASE CONNECTION
// // ============================
// const db = mysql.createPool({
//   uri: process.env.MYSQL_SERVICE_URL,
//   ssl: {
//     rejectUnauthorized: false,
//   },
//   waitForConnections: true,
//   connectionLimit: 10,
//   queueLimit: 0,
// });

// // ============================
// // RAZORPAY INSTANCE
// // ============================
// const razorpay = new Razorpay({
//   key_id: process.env.RAZORPAY_KEY_ID,
//   key_secret: process.env.RAZORPAY_KEY_SECRET,
// });

// // ============================
// // CREATE RAZORPAY ORDER
// // ============================
// router.post("/create-order", async (req, res) => {
//   try {
//     const { amount, order_id } = req.body;

//     if (!order_id || !amount) {
//       return res.status(400).json({
//         message: "Order ID and amount are required",
//       });
//     }

//     // 🔒 CHECK ORDER & PAYMENT STATUS
//     const [rows] = await db.query(
//       "SELECT payment_status FROM orders WHERE id = ?",
//       [order_id]
//     );

//     if (rows.length === 0) {
//       return res.status(404).json({
//         message: "Order not found",
//       });
//     }

//     if (rows[0].payment_status === "Paid") {
//       return res.status(400).json({
//         message: "Payment already completed for this order",
//       });
//     }

//     // 🔒 AMOUNT VALIDATION (₹1 MINIMUM)
//     const amountInPaise = Number(amount) * 100;

//     if (!amountInPaise || amountInPaise < 100) {
//       return res.status(400).json({
//         message: "Amount must be at least ₹1",
//       });
//     }

//     // ✅ CREATE RAZORPAY ORDER
//     const razorpayOrder = await razorpay.orders.create({
//       amount: amountInPaise,
//       currency: "INR",
//       receipt: `order_rcpt_${order_id}`,
//     });

//     res.json({
//       razorpayOrderId: razorpayOrder.id,
//       key: process.env.RAZORPAY_KEY_ID,
//     });
//   } catch (err) {
//     console.error("Create Razorpay order error:", err);
//     res.status(500).json({
//       message: "Payment order creation failed",
//     });
//   }
// });

// // ============================
// // VERIFY PAYMENT
// // ============================
// router.post("/verify", async (req, res) => {
//   try {
//     const {
//       razorpay_order_id,
//       razorpay_payment_id,
//       razorpay_signature,
//       order_id,
//     } = req.body;

//     if (
//       !razorpay_order_id ||
//       !razorpay_payment_id ||
//       !razorpay_signature ||
//       !order_id
//     ) {
//       return res.status(400).json({
//         message: "Invalid payment data",
//       });
//     }

//     // 🔐 VERIFY SIGNATURE
//     const body = `${razorpay_order_id}|${razorpay_payment_id}`;

//     const expectedSignature = crypto
//       .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
//       .update(body)
//       .digest("hex");

//     if (expectedSignature !== razorpay_signature) {
//       return res.status(400).json({
//         message: "Payment verification failed",
//       });
//     }

//     // 🔒 FINAL LOCK: UPDATE ORDER AS PAID
//     await db.query(
//       `
//       UPDATE orders
//       SET 
//         payment_status = 'Paid',
//         status = 'Preparing',
//         razorpay_payment_id = ?
//       WHERE id = ?
//       `,
//       [razorpay_payment_id, order_id]
//     );

//     res.json({
//       message: "Payment verified and order updated successfully",
//     });
//   } catch (err) {
//     console.error("Payment verification error:", err);
//     res.status(500).json({
//       message: "Payment verification error",
//     });
//   }
// });

// module.exports = router;


const express = require("express");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const mysql = require("mysql2/promise");
const router = express.Router();

require("dotenv").config();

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
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// ============================
// CREATE RAZORPAY ORDER
// ============================
router.post("/create-order", async (req, res) => {
  try {
    const { amount, order_id, currency, receipt } = req.body;

    // ✅ DEBUG LOG (ADD)
    console.log("➡️ CREATE-ORDER BODY:", req.body);

    // ✅ ENV SAFETY CHECK (ADD)
    if (
      !process.env.RAZORPAY_KEY_ID ||
      !process.env.RAZORPAY_KEY_SECRET
    ) {
      console.error("❌ Razorpay ENV variables missing");
      return res.status(500).json({
        message: "Payment gateway not configured",
      });
    }

    // 🔒 amount MUST exist (order_id optional now)
    if (!amount) {
      return res.status(400).json({
        message: "Amount is required",
      });
    }

    // 🔒 OLD FLOW VALIDATION (ONLY IF order_id EXISTS)
    if (order_id) {
      const [rows] = await db.query(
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
    }

    // 🔒 AMOUNT VALIDATION (₹1 MINIMUM)
    const amountInPaise = Number(amount);

    if (isNaN(amountInPaise) || amountInPaise < 100) {
      return res.status(400).json({
        message: "Amount must be at least ₹1",
      });
    }

    // ✅ CREATE RAZORPAY ORDER (SAFE)
    const razorpayOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: currency || "INR",
      receipt:
        receipt ||
        (order_id
          ? `order_rcpt_${order_id}`
          : `payment_rcpt_${Date.now()}`),
    });

    console.log("✅ Razorpay Order Created:", razorpayOrder.id);

    res.json({
      razorpayOrderId: razorpayOrder.id,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    // ✅ FULL ERROR LOG (ADD)
    console.error("🔥 Create Razorpay order error:", err);

    res.status(500).json({
      message: "Payment order creation failed",
      error: err.message, // 🔥 important for frontend debug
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
      cart,
      total_amount,
    } = req.body;

    console.log("➡️ VERIFY PAYMENT BODY:", req.body); // ✅ ADD

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        message: "Invalid payment data",
      });
    }

    // 🔐 VERIFY SIGNATURE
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

    /* ===================================================
       ✅ NEW FLOW: CREATE ORDER AFTER PAYMENT
    =================================================== */
    if (!order_id && cart && total_amount) {
      const vendor_id = cart[0]?.vendor_id;

      const [orderResult] = await db.query(
        `
        INSERT INTO orders 
        (vendor_id, total_amount, payment_status, status, razorpay_payment_id)
        VALUES (?, ?, 'Paid', 'Preparing', ?)
        `,
        [vendor_id, total_amount, razorpay_payment_id]
      );

      const newOrderId = orderResult.insertId;

      const orderItems = cart.map((item) => [
        newOrderId,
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

      return res.json({
        message: "Payment verified and order created successfully",
        order_id: newOrderId,
      });
    }

    /* ===================================================
       ✅ OLD FLOW: UPDATE EXISTING ORDER
    =================================================== */
    if (order_id) {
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

      return res.json({
        message: "Payment verified and order updated successfully",
      });
    }

    res.status(400).json({
      message: "Unable to process payment result",
    });
  } catch (err) {
    console.error("🔥 Payment verification error:", err);

    res.status(500).json({
      message: "Payment verification error",
      error: err.message,
    });
  }
});

module.exports = router;
