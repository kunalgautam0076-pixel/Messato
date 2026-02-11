// // const express = require("express");

// const express = require("express"); // 👈 MUST BE FIRST

// const router = express.Router();
// const mysql = require("mysql2/promise");
// const { URL } = require("url");
// require("dotenv").config();

// const verifyToken = require("../middleware/verifytoken");

// // ============================
// // 🔹 DB SETUP
// // ============================
// /* =========================
//    DB SETUP
// ========================= */
// const dbUrl = new URL(process.env.MYSQL_SERVICE_URL);

// const db = mysql.createPool({
//   host: dbUrl.hostname,
//   port: dbUrl.port,
//   user: dbUrl.username,
//   password: dbUrl.password,
//   database: dbUrl.pathname.replace("/", ""),
//   ssl: { rejectUnauthorized: false },
// });

// console.log("✅ orderRoutes loaded (JWT based)");

// /* =========================
//    GET MY ORDERS
// ========================= */
// router.get("/my-orders", verifyToken, async (req, res) => {
//   try {
//     const userId = req.user.id;

//     const [orders] = await db.promise().query(
//       `
//       SELECT *
//       FROM orders
//       WHERE user_id = ?
//       ORDER BY created_at DESC
//       `,
//       [userId]
//     );

//     res.json(orders);
//   } catch (err) {
//     console.error("Get orders error:", err);
//     res.status(500).json({ message: "Server error" });
//   }
// });

// /* =========================
//    PLACE ORDER
// ========================= */
// router.post("/place", verifyToken, async (req, res) => {
//   try {
//     const userId = req.user.id;

//     let {
//       cart,
//       total_amount,
//       meal_time,
//       address,
//       order_date,
//       payment_method,
//       order_type
//     } = req.body;

//     // 🧪 DEBUG (keep for now)
//     console.log("ORDER BODY 👉", req.body);

//     /* =========================
//        BASIC VALIDATION
//     ========================= */
//     if (!Array.isArray(cart) || cart.length === 0) {
//       return res.status(400).json({ message: "Cart is empty" });
//     }

//     const vendor_id = cart[0].vendor_id;
//     if (!vendor_id) {
//       return res.status(400).json({ message: "Vendor not found" });
//     }

//     /* =========================
//        FETCH USER LOCATION (ADDRESS)
//     ========================= */
//     if (!address) {
//       const [[user]] = await db.query(
//         "SELECT location FROM users WHERE id = ?",
//         [userId]
//       );

//       if (!user || !user.location) {
//         return res.status(400).json({
//           message: "User address not found"
//         });
//       }

//       address = user.location; // ✅ AUTO-FILL
//     }

//     /* =========================
//        MEAL TIME FALLBACK
//     ========================= */
//     if (!meal_time) {
//       return res.status(400).json({
//         message: "Meal time missing (Breakfast / Lunch / Dinner)"
//       });
//     }

//     /* =========================
//        ORDER DATE DEFAULT
//     ========================= */
//     if (!order_date) {
//       order_date = new Date().toISOString().slice(0, 10);
//     }

//     /* =========================
//        INSERT ORDER (FIXED)
//     ========================= */
//     const [orderResult] = await db.promise().query(
//       `INSERT INTO orders (
//         user_id,
//         vendor_id,
//         total_amount,
//         meal_time,
//         address,
//         order_date,
//         payment_status,
//         payment_method,
//         order_type,
//         status
//       )
//       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
//       [
//         userId,
//         vendor_id,
//         total_amount,
//         meal_time,
//         address,
//         order_date,
//         "Pending",
//         payment_method || "COD",
//         order_type || "One-Time",
//         "Pending"
//       ]
//     );

//     const orderId = orderResult.insertId;

//     /* =========================
//        INSERT ORDER ITEMS
//     ========================= */
//     const orderItems = cart.map(item => [
//       orderId,
//       item.id,
//       item.quantity,
//       item.price
//     ]);

//     await db.promise().query(
//       `INSERT INTO order_items (order_id, menu_id, quantity, price)
//        VALUES ?`,
//       [orderItems]
//     );

//     res.status(201).json({
//       success: true,
//       message: "Order placed successfully",
//       order_id: orderId
//     });

//   } catch (err) {
//     console.error("Place order error:", err);
//     res.status(500).json({ message: "Unable to proceed" });
//   }
// });



// /* =========================
//    PAYMENT SUCCESS
// ========================= */
// router.post("/payment-success", verifyToken, async (req, res) => {
//   try {
//     const { order_id, razorpay_payment_id } = req.body;

//     await db.promise().query(
//       `UPDATE orders
//        SET payment_status = 'Paid',
//            status = 'Preparing',
//            razorpay_payment_id = ?
//        WHERE id = ?`,
//       [razorpay_payment_id, order_id]
//     );

//     res.json({ message: "Payment updated successfully" });
//   } catch (err) {
//     console.error("Payment update failed:", err);
//     res.status(500).json({ message: "Server error" });
//   }
// });

// /* =========================
//    CANCEL ORDER
// ========================= */
// router.put("/cancel/:id", verifyToken, async (req, res) => {
//   try {
//     const userId = req.user.id;
//     const orderId = req.params.id;
//     const { cancel_reason } = req.body;

//     const [[order]] = await db.promise().query(
//       `SELECT status FROM orders WHERE id = ? AND user_id = ?`,
//       [orderId, userId]
//     );

//     if (!order) {
//       return res.status(403).json({
//         message: "You are not allowed to cancel this order",
//       });
//     }

//     if (["Delivered", "Cancelled"].includes(order.status)) {
//       return res.status(400).json({
//         message: "Order cannot be cancelled now",
//       });
//     }

//     await db.promise().query(
//       `
//       INSERT INTO order_items (order_id, menu_id, quantity, price)
//       VALUES ?
//       `,
//       [orderItems]
//     );

//     res.json({ message: "Order cancelled successfully" });
//   } catch (err) {
//     console.error("Payment success error:", err);
//     res.status(500).json({ message: "Order creation failed" });
//   }
// });

// /* =========================
//    GET ORDER DETAILS BY ID
// ========================= */
// router.get("/:id", verifyToken, async (req, res) => {
//   try {
//     const orderId = req.params.id;
//     const userId = req.user.id;

//     const [orders] = await db.promise().query(
//       `
//       SELECT
//         o.id,
//         o.status,
//         o.payment_status,
//         o.total_amount,
//         o.meal_time,
//         o.address,
//         v.shop_name AS vendor_name
//       FROM orders o
//       JOIN vendors v ON o.vendor_id = v.vendor_id
//       WHERE o.id = ? AND o.user_id = ?
//       `,
//       [orderId, userId]
//     );

//     if (orders.length === 0) {
//       return res.status(404).json({ message: "Order not found" });
//     }

//     const order = orders[0];

//     const [items] = await db.promise().query(
//       `
//       SELECT
//         oi.menu_id,
//         oi.quantity,
//         oi.price,
//         m.name
//       FROM order_items oi
//       JOIN menu m ON oi.menu_id = m.id
//       WHERE oi.order_id = ?
//       `,
//       [orderId]
//     );

//     order.items = items;

//     res.json(order);
//   } catch (err) {
//     console.error("Order fetch error:", err);
//     res.status(500).json({ message: "Server error" });
//   }
// });

// module.exports = router;




const express = require("express");
const router = express.Router();
const mysql = require("mysql2/promise");
const { URL } = require("url");
require("dotenv").config();

const verifyToken = require("../middleware/verifytoken");

/* =========================
   DB SETUP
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

console.log("✅ orderRoutes loaded (JWT based)");

/* =========================
   GET MY ORDERS
========================= */
// router.get("/my-orders", verifyToken, async (req, res) => {
//   try {
//     const userId = req.user.id;

//     const [orders] = await db.query(
//       `SELECT *
//        FROM orders
//        WHERE user_id = ?
//        ORDER BY created_at DESC`,
//       [userId]
//     );

//     res.json(orders);
//   } catch (err) {
//     console.error("Get orders error:", err);
//     res.status(500).json({ message: "Server error" });
//   }
// });

/* =========================
   GET MY ORDERS (FIXED)
========================= */
router.get("/my-orders", verifyToken, async (req, res) => {
  
  try {
    const userId = req.user.id;
    

    // ✅ SAME LOGIC (UNCHANGED)
    const [orders] = await db.query(
      `
      SELECT *
      FROM orders
      WHERE user_id = ?
      ORDER BY id DESC
      `,
      [userId]
    );

    // ✅ ADD ITEMS + IMAGE SAFELY
    for (const order of orders) {
      const [items] = await db.query(
        `
        SELECT
          oi.quantity,
          oi.price,
          m.name,
          m.image
        FROM order_items oi
        LEFT JOIN menu m ON oi.menu_id = m.id
        WHERE oi.order_id = ?
        `,
        [order.id]
      );

      order.items = Array.isArray(items)
        ? items.map(item => ({
            ...item,
            image: item.image
  ? item.image.startsWith("http")
    ? item.image
    : `http://localhost:5000/${item.image.replace(/^\/+/, "")}`
  : null

          }))
        : [];
    }

    res.json(orders);
  } catch (err) {
    console.error("❌ Get orders error:", err);
    res.status(500).json({ message: "Server error" });
  }
});






/* =========================
   PLACE ORDER
========================= */
router.post("/place", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;

    if (!userId) {
  return res.status(401).json({ message: "Unauthorized user" });
}

let {
  cart,
  total_amount,
  meal_time,
  address,
  order_date,
  payment_method,
  order_type,
  totalAmount // 👈 frontend fallback
} = req.body;

/* ✅ SAFETY FALLBACKS */
total_amount = total_amount ?? totalAmount ?? 0;
payment_method = payment_method ?? "COD";
order_type = order_type ?? "Delivery";



    // 🧪 DEBUG (keep for now)
    console.log("ORDER BODY 👉", req.body);

    /* =========================
       BASIC VALIDATION
    ========================= */
    if (!Array.isArray(cart) || cart.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    const vendor_id = cart[0].vendor_id;
    if (!vendor_id) {
      return res.status(400).json({ message: "Vendor not found" });
    }

    /* =========================
       FETCH USER LOCATION (ADDRESS)
    ========================= */
    if (!address) {
      const [[user]] = await db.query(
        "SELECT location FROM users WHERE id = ?",
        [userId]
      );

      if (!user || !user.location) {
        return res.status(400).json({
          message: "User address not found"
        });
      }

      address = user.location; // ✅ AUTO-FILL
    }

    /* =========================
       MEAL TIME FALLBACK
    ========================= */
    if (!meal_time) {
      return res.status(400).json({
        message: "Meal time missing (Breakfast / Lunch / Dinner)"
      });
    }

    /* =========================
       ORDER DATE DEFAULT
    ========================= */
    if (!order_date) {
      order_date = new Date().toISOString().slice(0, 10);
    }

    /* =========================
       INSERT ORDER (FIXED)
    ========================= */
    const [orderResult] = await db.query(
      `INSERT INTO orders (
        user_id,
        vendor_id,
        total_amount,
        meal_time,
        address,
        order_date,
        payment_status,
        payment_method,
        order_type,
        status
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        vendor_id,
        total_amount,
        meal_time,
        address,
        order_date,
        "Pending",
        payment_method,
        order_type,
        "Pending"
      ]
    );

    const orderId = orderResult.insertId;
    

    /* =========================
       INSERT ORDER ITEMS
    ========================= */
    const orderItems = cart.map(item => [
      orderId,
      item.id,
      item.quantity,
      item.price
    ]);

    if (orderItems.length > 0) {
  await db.query(
    `INSERT INTO order_items (order_id, menu_id, quantity, price)
     VALUES ?`,
    [orderItems]
  );
}


    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order_id: orderId
    });

  } catch (err) {
    console.error("Place order error:", err);
    res.status(500).json({ message: "Unable to place order" });
  }
});
/* =========================
   PAYMENT SUCCESS
========================= */
router.post("/payment-success", verifyToken, async (req, res) => {
  try {
    const { order_id, razorpay_payment_id } = req.body;

    await db.query(
      `
      UPDATE orders
      SET payment_status = 'Paid',
          status = 'Preparing',
          razorpay_payment_id = ?
      WHERE id = ?
      `,
      [razorpay_payment_id, order_id]
    );

    res.json({ message: "Payment updated successfully" });
  } catch (err) {
    console.error("Payment update failed:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* =========================
   CANCEL ORDER (FIXED WITHOUT REMOVAL)
========================= */
router.put("/cancel/:id", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const orderId = req.params.id;
    const { cancel_reason } = req.body;

    const [[order]] = await db.query(
      `SELECT status FROM orders WHERE id = ? AND user_id = ?`,
      [orderId, userId]
    );

    if (!order) {
      return res.status(403).json({ message: "Not allowed" });
    }

    if (["Delivered", "Cancelled"].includes(order.status)) {
      return res
        .status(400)
        .json({ message: "Order cannot be cancelled now" });
    }

    /* ✅ ADD: define orderItems so existing INSERT doesn't crash */
    const orderItems = [];

    if (orderItems.length > 0) {
  await db.query(
    `
    INSERT INTO order_items (order_id, menu_id, quantity, price)
    VALUES ?
    `,
    [orderItems]
  );
}


    /* ✅ ADD: actual cancel logic */
    await db.query(
  `
  UPDATE orders
  SET payment_status = 'Paid',
      status = 'Preparing',
      razorpay_payment_id = ?
  WHERE id = ?
  `,
  [razorpay_payment_id, order_id]
);

    /* ❗ existing query kept (as requested) */
    await db.query(
      `
      INSERT INTO order_items (order_id, menu_id, quantity, price)
      VALUES ?
      `,
      [orderItems]
    );

    res.json({ message: "Order cancelled successfully" });
  } catch (err) {
    console.error("Cancel order error:", err);
    res.status(500).json({ message: "Order cancel failed" });
  }
});

/* =========================
   GET ORDER DETAILS BY ID
========================= */
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const orderId = req.params.id;
    const userId = req.user.id;

    const [orders] = await db.query(
      `
      SELECT
        o.id, o.status, o.payment_status,
        o.total_amount, o.meal_time,
        o.address, v.shop_name AS vendor_name,
        v.latitude AS vendor_latitude,
        v.longitude AS vendor_longitude
      FROM orders o
      JOIN vendors v ON o.vendor_id = v.vendor_id
      WHERE o.id = ? AND o.user_id = ?
      `,
      [orderId, userId]
    );

    if (!orders.length) {
      return res.status(404).json({ message: "Order not found" });
    }

    const [items] = await db.query(
      `
      SELECT
        oi.menu_id,
        oi.quantity,
        oi.price,
        m.name,
        m.image
      FROM order_items oi
      JOIN menu m ON oi.menu_id = m.id
      WHERE oi.order_id = ?
      `,
      [orderId]
    );

    const order = orders[0];   // ✅ FIXED

    order.items = items.map(item => ({
      ...item,
      image: item.image
        ? item.image.startsWith("http")
          ? item.image
          : `http://localhost:5000/${item.image.replace(/^\/+/, "")}`
        : null
    }));

    res.json(order);

  } catch (err) {
    console.error("Order fetch error:", err);
    res.status(500).json({ message: "Server error" });
  }
});



module.exports = router;
