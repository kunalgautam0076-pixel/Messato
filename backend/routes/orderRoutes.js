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
   TIME VALIDATION FUNCTION
========================= */
const isMealAllowed = (mealType) => {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 11 && mealType === "Breakfast") return false;
  if (hour >= 11 && hour < 17 && mealType === "Lunch") return false;
  if (hour >= 17 && mealType === "Dinner") return false;

  return true;
};





/* =========================
   GET MY ORDERS (FIXED)
========================= */
router.get("/my-orders", verifyToken, async (req, res) => {
  
  try {
    const userId = req.auth.id;
    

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
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const userId = req.auth.id;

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
      totalAmount
    } = req.body;

    /* ================= FALLBACKS ================= */

    total_amount = Number(total_amount ?? totalAmount ?? 0);
    payment_method = payment_method ?? "COD";
    order_type = order_type ?? "One-Time";

    if (payment_method === "ONLINE") {
      payment_method = "RAZORPAY";
    }

    const allowedOrderTypes = ["One-Time", "Subscription"];
    if (!allowedOrderTypes.includes(order_type)) {
      order_type = "One-Time";
    }

    /* ================= VALIDATION ================= */

    if (!Array.isArray(cart) || cart.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    const vendor_id = cart[0].vendor_id;

    if (!vendor_id) {
      return res.status(400).json({ message: "Vendor not found" });
    }

    if (!total_amount || total_amount <= 0) {
      return res.status(400).json({ message: "Invalid order amount" });
    }

    /* ================= ADDRESS ================= */

    if (!address) {
      const [[user]] = await connection.query(
        "SELECT location FROM users WHERE id = ?",
        [userId]
      );

      if (!user?.location) {
        return res.status(400).json({
          message: "User address not found"
        });
      }

      address = user.location;
    }

    /* ================= MEAL TIME ================= */

    if (!meal_time) {
      return res.status(400).json({ message: "Meal time missing" });
    }



    // nbvbvhbvvghv

    /* ================= TIME CHECK ================= */

if (!isMealAllowed(meal_time)) {
  await connection.rollback();   // 🔥 VERY IMPORTANT
  connection.release();          // 🔥 VERY IMPORTANT

  return res.status(400).json({
    message: "This meal is out of stock for current time"
  });
}

    /* ================= ORDER DATE ================= */

    if (!order_date) {
      order_date = new Date().toISOString().slice(0, 10);
    }

    /* ================= STATUS LOGIC ================= */

    let payment_status = "Pending";
    let order_status = "Pending";

    if (payment_method === "COD") {
      order_status = "Preparing";   // direct kitchen flow
    }

    /* ================= INSERT ORDER ================= */

    const [orderResult] = await connection.query(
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
        payment_status,
        payment_method,
        order_type,
        order_status
      ]
    );

    const orderId = orderResult.insertId;

    /* ================= ORDER ITEMS ================= */

    const orderItems = cart.map(item => [
      orderId,
      item.id,
      item.quantity,
      item.price
    ]);

    await connection.query(
      `INSERT INTO order_items (order_id, menu_id, quantity, price)
       VALUES ?`,
      [orderItems]
    );

    await connection.commit();

    /* ================= RESPONSE ================= */

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order_id: orderId
    });

  } catch (err) {
    await connection.rollback();
    console.error("Place order error:", err);

    res.status(500).json({
      message: "Unable to place order",
      error: err.message
    });
  } finally {
    connection.release();
  }
});


/* =========================
   PAYMENT SUCCESS
========================= */
router.post("/payment-success", verifyToken, async (req, res) => {
  try {
    const { order_id, razorpay_payment_id } = req.body;

    // bjbhjgjygjhgjhgjh1819191919

    await db.query(
  `
  UPDATE orders
  SET status = 'Cancelled',
      cancel_reason = ?
  WHERE id = ? AND user_id = ?
  `,
  [cancel_reason || "User Cancelled", orderId, userId]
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
    const userId = req.auth.id;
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
    
// mnmnmnmn

await db.query(
  `
  UPDATE orders
  SET status = 'Cancelled',
      cancel_reason = ?
  WHERE id = ? AND user_id = ?
  `,
  [cancel_reason || "User Cancelled", orderId, userId]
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
    const userId = req.auth.id;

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

router.post("/bill-preview", verifyToken, async (req, res) => {
  try {
    const { cart } = req.body;

    if (!cart?.length) {
      return res.status(400).json({ message: "Cart empty" });
    }

    /* GET MENU DATA */
    const ids = cart.map(i => i.id);

    const [items] = await db.query(
      `SELECT id, price, name FROM menu WHERE id IN (?)`,
      [ids]
    );

    /* CONFIG */
    const [configRows] = await db.query(
      `SELECT * FROM app_config`
    );

    const config = {};
    configRows.forEach(c => config[c.key] = Number(c.value));

    let itemTotal = 0;

    const detailedItems = items.map(dbItem => {
      const cartItem = cart.find(c => c.id === dbItem.id);
      const total = dbItem.price * cartItem.quantity;

      itemTotal += total;

      return {
        ...dbItem,
        quantity: cartItem.quantity,
        total
      };
    });

    const gst = (itemTotal * config.gst_percent) / 100;

    const grandTotal =
      itemTotal +
      config.delivery_charge +
      config.handling_charge +
      gst;

    res.json({
      items: detailedItems,
      itemTotal,
      deliveryCharge: config.delivery_charge,
      handlingCharge: config.handling_charge,
      gst,
      grandTotal
    });

  } catch (err) {
    res.status(500).json({ message: "Bill preview failed" });
  }
});

router.post("/verify", async (req, res) => {
  const { razorpay_payment_id, razorpay_order_id, razorpay_signature, order_id } = req.body;

  // 🔐 signature verification logic here

  await db.query(
    `UPDATE orders 
     SET payment_status = 'Paid',
         status = 'Preparing'
     WHERE id = ?`,
    [order_id]
  );

  res.json({ success: true });
});



module.exports = router;