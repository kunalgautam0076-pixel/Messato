const Vendor = require("../models/vendorModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");
const cloudinary = require("../config/cloudinary");

/* =================================================
   🔹 VENDOR SIGNUP
================================================= */
const vendorSignup = async (req, res) => {
  try {
    const { shopName, ownerName, email, phone, location, password } = req.body;

    if (!shopName || !ownerName || !email || !phone || !location || !password) {
      return res.status(400).json({ message: "All fields required" });
    }

    await Vendor.createVendor({
      shopName,
      ownerName,
      email: email.trim().toLowerCase(),
      phone,
      location,
      password,
    });

    return res.status(201).json({
      success: true,
      message: "Vendor registered successfully",
    });
  } catch (err) {
    console.error("❌ VENDOR SIGNUP ERROR:", err);

    if (err.message === "VENDOR_EXISTS") {
      return res.status(400).json({ message: "Vendor already exists" });
    }

    return res.status(500).json({ message: "Signup failed" });
  }
};

/* =================================================
   🔹 VENDOR LOGIN
================================================= */
/* =================================================
   🔹 VENDOR LOGIN (FIXED)
================================================= */
/* =================================================
   🔹 VENDOR LOGIN (FINAL FIXED)
================================================= */
const vendorLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    // 🔍 normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // 🔍 fetch vendor
    const vendor = await Vendor.findVendorByEmail(normalizedEmail);

    if (!vendor) {
      return res.status(404).json({ message: "Vendor not found" });
    }

    // 🔐 password check
    const isMatch = await bcrypt.compare(password, vendor.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Wrong password" });
    }

    // ✅ SESSION
    req.session.user = {
      id: vendor.vendor_id,
      role: "vendor",
    };

    // ✅ JWT
    const token = jwt.sign(
      { id: vendor.vendor_id, role: "vendor" },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.json({
      success: true,
      message: "Login successful",
      token,
      vendor: {
        id: vendor.vendor_id,
        shopName: vendor.shop_name,
        ownerName: vendor.owner_name,
        email: vendor.email,
        status: vendor.status,
      },
    });
  } catch (err) {
    console.error("❌ VENDOR LOGIN ERROR:", err);
    return res.status(500).json({ message: "Login failed" });
  }
};

/* =================================================
   🔹 VENDOR DASHBOARD
================================================= */
const vendorDashboard = async (req, res) => {
  try {
    const vendorId = req.session.user?.id;

    if (!vendorId) {
      return res.status(401).json({ message: "Vendor not logged in" });
    }

    const [orders] = await db.query(
      `SELECT status, total_amount
       FROM orders
       WHERE vendor_id = ?
       AND created_at >= CURDATE()`,
      [vendorId]
    );

    const orderStatus = {};
    orders.forEach((o) => {
      orderStatus[o.status] = (orderStatus[o.status] || 0) + 1;
    });

    return res.json({
      totalOrders: orders.length,
      delivered: orders.filter((o) => o.status === "delivered").length,
      pending: orders.filter((o) => o.status !== "delivered").length,
      revenue: orders.reduce(
        (sum, o) => sum + Number(o.total_amount || 0),
        0
      ),
      orderStatus,
      ordersByTime: {},
      reviews: [],
    });
  } catch (err) {
    console.error("❌ DASHBOARD ERROR:", err);
    return res.status(500).json({ message: "Failed to load dashboard" });
  }
};


/* =================================================
   🔹 ADD MENU (FIXED: CLOUDINARY + DB)
================================================= */
const addMenu = async (req, res) => {
  try {
    const vendorId = req.session.user?.id;

    if (!vendorId) {
      return res.status(401).json({ message: "Vendor not logged in" });
    }

    const { name, price, cuisine, mealType, foodType } = req.body;

    if (!name || !price || !mealType) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "Image is required" });
    }

    // 🔹 Upload image to Cloudinary
    const result = await cloudinary.uploader.upload(req.file.path);

    // 🔹 Insert menu into DB
    await db.query(
      `INSERT INTO menu 
       (vendor_id, name, price, cuisine, meal_type, food_type, image) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        vendorId,
        name,
        price,
        cuisine,
        mealType,
        foodType,
        result.secure_url,
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Menu added successfully",
    });
  } catch (err) {
    console.error("❌ ADD MENU ERROR:", err);
    return res.status(500).json({ message: "Failed to add menu" });
  }
};


/* =================================================
   🔹 GET VENDOR MENU
================================================= */
const getVendorMenu = async (req, res) => {
  try {
    const vendorId = req.session.user?.id;

    if (!vendorId) {
      return res.status(401).json({ message: "Vendor not logged in" });
    }

    const [menu] = await db.query(
      `SELECT * FROM menu WHERE vendor_id = ? ORDER BY created_at DESC`,
      [vendorId]
    );

    return res.json(menu);
  } catch (err) {
    console.error("❌ FETCH MENU ERROR:", err);
    return res.status(500).json({ message: "Failed to fetch menu" });
  }
};



// [[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]

const updateMenu = async (req, res) => {
  try {
    const vendorId = req.session.user?.id;
    const { id } = req.params;

    if (!vendorId) {
      return res.status(401).json({ message: "Vendor not logged in" });
    }

    const {
      name,
      price,
      cuisine,
      foodType,
      mealType,
    } = req.body;

    let imageUrl = null;

    // Image optional
    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path);
      imageUrl = result.secure_url;
    }

    const [resultDb] = await db.query(
      `
      UPDATE menu
      SET 
        name = ?,
        price = ?,
        cuisine = ?,
        food_type = ?,
        meal_type = ?,
        image = COALESCE(?, image)
      WHERE id = ? AND vendor_id = ?
      `,
      [
        name,
        price,
        cuisine,
        foodType,
        mealType,
        imageUrl,
        id,
        vendorId,
      ]
    );

    if (resultDb.affectedRows === 0) {
      return res.status(404).json({ message: "Menu not found" });
    }

    return res.json({
      success: true,
      message: "Menu updated successfully",
    });
  } catch (err) {
    console.error("❌ UPDATE MENU ERROR:", err);
    return res.status(500).json({ message: "Failed to update menu" });
  }
};




// ]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]

/* =================================================
   🔹 DELETE MENU
================================================= */
const deleteMenu = async (req, res) => {
  try {
    const vendorId = req.session.user?.id;
    const { id } = req.params;

    if (!vendorId) {
      return res.status(401).json({ message: "Vendor not logged in" });
    }

    await db.query(
      `DELETE FROM menu WHERE id = ? AND vendor_id = ?`,
      [id, vendorId]
    );

    return res.json({ message: "Menu deleted successfully" });
  } catch (err) {
    console.error("❌ DELETE MENU ERROR:", err);
    return res.status(500).json({ message: "Failed to delete menu" });
  }
};

const getVendorOrders = async (req, res) => {
  try {
    const [orders] = await db.query(`
      SELECT
        o.id,
        o.user_id,
        o.vendor_id,

        LOWER(o.meal_time) AS meal_type,
        o.status AS order_status,
        o.payment_status,
        o.total_amount AS amount,
        o.address,
        o.reject_reason,
        o.created_at,

        u.name AS user_name

      FROM orders o
      LEFT JOIN users u ON u.id = o.user_id
      ORDER BY o.created_at DESC
    `);

    return res.json(orders);
  } catch (err) {
    console.error("❌ GET VENDOR ORDERS ERROR:", err);
    return res.status(500).json({ message: "Failed to fetch orders" });
  }
};

   /* ===============================
   UPDATE ORDER STATUS (FIXED)
================================ */
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params; // order id
    const { order_status, reason } = req.body;

    if (!order_status) {
      return res.status(400).json({ message: "order_status is required" });
    }

    // 🔁 Map frontend status → DB status
    let dbStatus = order_status;

    if (order_status === "Accepted") dbStatus = "accepted";
    if (order_status === "Rejected") dbStatus = "rejected";
    if (order_status === "Delivered") dbStatus = "delivered";
    if (order_status === "Cancelled") dbStatus = "cancelled";

    // ✅ 1️⃣ Update order status
    await db.query(
      `
      UPDATE orders
      SET status = ?, reject_reason = ?
      WHERE id = ?
      `,
      [dbStatus, reason || null, id]
    );

    // 🔔 2️⃣ INSERT NOTIFICATION (ONLY FOR ACCEPT / REJECT)
    if (dbStatus === "accepted" || dbStatus === "rejected") {
      // Get user_id of order
      const [[order]] = await db.query(
        `SELECT user_id FROM orders WHERE id = ?`,
        [id]
      );

      if (order && order.user_id) {
        const message =
          dbStatus === "accepted"
            ? "🎉 Your order has been accepted by the vendor"
            : "❌ Your order has been rejected by the vendor";

        await db.query(
          `
          INSERT INTO user_notifications
          (user_id, order_id, message, is_read, created_at)
          VALUES (?, ?, ?, 0, NOW())
          `,
          [order.user_id, id, message]
        );

        console.log("✅ Notification inserted for user:", order.user_id);
      } else {
        console.log("❌ No user found for order:", id);
      }
    }

    return res.json({
      success: true,
      message: "Order updated successfully",
    });
  } catch (err) {
    console.error("❌ UPDATE ORDER STATUS ERROR:", err);
    return res.status(500).json({ message: "Failed to update order" });
  }
};



/* ===============================
   DELETE ORDER
================================ */
const deleteOrder = async (req, res) => {
  const { id } = req.params;

  await db.query("DELETE FROM orders WHERE id = ?", [id]);

  res.json({ message: "Order deleted" });
};



/* =================================================
   🔹 EXPORTS
================================================= */
module.exports = {
  vendorSignup,
  vendorLogin,
  vendorDashboard,
  addMenu,
  getVendorMenu,
  deleteMenu,
  getVendorOrders,
  updateOrderStatus,
  deleteOrder,
  updateMenu,
};