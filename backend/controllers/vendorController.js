const Vendor = require("../models/vendorModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");
const cloudinary = require("../config/cloudinary");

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

    // ✅ HANDLE CUSTOM ERROR
    if (err.code === "VENDOR_EXISTS") {
      return res.status(400).json({
        success: false,
        message: "Vendor already exists with this email",
      });
    }

    console.error("❌ VENDOR SIGNUP ERROR:", err);
    return res.status(500).json({ message: "Signup failed" });
  }
};

const vendorLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const vendor = await Vendor.findVendorByEmail(email);

    if (!vendor) {
      return res.status(404).json({ message: "Vendor not found" });
    }

    const isMatch = await bcrypt.compare(password, vendor.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid password" });
    }

    const token = jwt.sign(
      { id: vendor.vendor_id, role: "vendor" },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      success: true,
      token,
      vendor: {
        id: vendor.vendor_id,
        shopName: vendor.shop_name,
        status: vendor.status,                // ✅ IMPORTANT
        reject_reason: vendor.reject_reason,  // ✅ IMPORTANT
      },
    });

  } catch (err) {
    console.error("❌ VENDOR LOGIN ERROR:", err);
    res.status(500).json({ message: "Login failed" });
  }
};


const vendorDashboard = async (req, res) => {
  try {
    const vendorId = req.auth.id;

    if (!vendorId) {
      return res.status(401).json({ message: "Vendor not logged in" });
    }

    /* TOTAL ORDERS */
    const [totalRows] = await db.query(
      `SELECT COUNT(*) as totalOrders
       FROM orders
       WHERE vendor_id = ?`,
      [vendorId]
    );

    const totalOrders = totalRows[0]?.totalOrders || 0;

    /* STATUS COUNTS */
    const [statusRows] = await db.query(
      `SELECT status, COUNT(*) as count
       FROM orders
       WHERE vendor_id = ?
       GROUP BY status`,
      [vendorId]
    );

    const orderStatus = {};
    let delivered = 0;
    let pending = 0;

    statusRows.forEach((row) => {
      orderStatus[row.status] = row.count;

      if (row.status.toLowerCase() === "delivered")
        delivered = row.count;

      if (row.status.toLowerCase() === "pending")
        pending = row.count;
    });

    /* TOTAL REVENUE */
    const [revenueRows] = await db.query(
      `SELECT COALESCE(SUM(total_amount),0) as revenue
       FROM orders
       WHERE vendor_id = ?
       AND status = 'Delivered'`,
      [vendorId]
    );

    const revenue = revenueRows[0]?.revenue || 0;

    /* ORDERS BY DATE */
    const [dateRows] = await db.query(
      `SELECT DATE(created_at) as day,
              COUNT(*) as orders
       FROM orders
       WHERE vendor_id = ?
       GROUP BY DATE(created_at)
       ORDER BY day ASC`,
      [vendorId]
    );

    const ordersByTime = {};
    dateRows.forEach((row) => {
      const label = new Date(row.day).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      });
      ordersByTime[label] = row.orders;
    });

    /* MONTHLY REVENUE (FIXED) */
    const [monthlyRows] = await db.query(
      `
      SELECT 
        DATE_FORMAT(created_at, '%Y-%m') as month_key,
        DATE_FORMAT(created_at, '%b %Y') as month,
        SUM(total_amount) as revenue
      FROM orders
      WHERE vendor_id = ?
      AND status = 'Delivered'
      GROUP BY month_key, month
      ORDER BY month_key ASC
      `,
      [vendorId]
    );

    const monthlyRevenue = monthlyRows.map((row) => ({
      month: row.month,
      revenue: Number(row.revenue),
    }));

    /* LATEST REVIEWS */
    const [reviews] = await db.query(
      `
      SELECT r.rating, r.comment, u.name AS user_name
      FROM reviews r
      JOIN users u ON u.id = r.user_id
      WHERE r.vendor_id = ?
      ORDER BY r.created_at DESC
      LIMIT 5
      `,
      [vendorId]
    );

    res.json({
      totalOrders,
      delivered,
      pending,
      revenue,
      orderStatus,
      ordersByTime,
      monthlyRevenue,
      reviews,
    });

  } catch (err) {
    console.error("❌ DASHBOARD ERROR:", err);
    res.status(500).json({ message: "Dashboard fetch failed" });
  }
};

/* =================================================
   🔹 ADD MENU (FIXED: CLOUDINARY + DB)
================================================= */


const addMenu = async (req, res) => {
  try {
    // ✅ Vendor ID from auth middleware
    const vendorId = req.auth?.id;

    if (!vendorId) {
      return res.status(401).json({ message: "Vendor not logged in" });
    }

    console.log("REQ BODY 👉", req.body);

    // ✅ Get form fields
    const {
      name,
      price,
      cuisine,
      foodType,
      mealType,
      latitude,
      longitude,
      dayOfWeek
    } = req.body;

    // ✅ Basic validation
    if (!name || !price || !mealType || !dayOfWeek) {
      return res.status(400).json({
        message: "Missing required fields"
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: "Image is required"
      });
    }

    // ✅ Upload image to Cloudinary
    const uploadResult = await cloudinary.uploader.upload(req.file.path);

    // ✅ Get secure image URL
    const imageUrl = uploadResult.secure_url;

    // ✅ Insert into database
    await db.query(
      `INSERT INTO menu 
      (vendor_id, name, price, cuisine, meal_type, food_type, latitude, longitude, image, day_of_week)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        vendorId,
        name,
        price,
        cuisine || null,
        mealType,
        foodType || "Veg",
        latitude || null,
        longitude || null,
        imageUrl,
        dayOfWeek
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Menu added successfully"
    });

  } catch (err) {
    console.error("❌ ADD MENU ERROR:", err);
    return res.status(500).json({
      message: "Failed to add menu"
    });
  }
};



/* =================================================
   🔹 GET VENDOR MENU
================================================= */
const getVendorMenu = async (req, res) => {
  try {
    console.log("AUTH 👉", req.auth);

    const vendorId = req.auth?.id;

    if (!vendorId) {
      return res.status(401).json({ message: "Vendor not logged in" });
    }

    const [menu] = await db.query(
      `SELECT * FROM menu WHERE vendor_id = ? ORDER BY id DESC`,
      [vendorId]
    );

    console.log("MENU RESULT 👉", menu);

    return res.json(menu);

  } catch (err) {
    console.error("❌ FETCH MENU ERROR FULL:", err);
    return res.status(500).json({ message: err.message });
  }
};

// [[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]

const updateMenu = async (req, res) => {
  try {
const vendorId = req.auth.id;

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
    const vendorId = req.auth.id;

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
  
// 987868756656545434

const getVendorOrders = async (req, res) => {
  try {
    const vendorId = req.auth.id;

if (!vendorId) {
  return res.status(401).json({ message: "Vendor not logged in" });
}


    const [orders] = await db.query(
      `
      SELECT
        o.id,
        o.user_id,
        o.vendor_id,
        LOWER(o.meal_time) AS meal_type,
        o.status AS order_status,      -- ✅ ALIAS FIX
        o.payment_status,
        o.total_amount AS amount,
        o.address,
        o.reject_reason,
        o.created_at,
        u.name AS user_name
      FROM orders o
      LEFT JOIN users u ON u.id = o.user_id
      WHERE o.vendor_id = ?
      ORDER BY o.created_at DESC
      `,
      [vendorId]
    );

    return res.json(orders);
  } catch (err) {
    console.error("❌ GET VENDOR ORDERS ERROR:", err);
    return res.status(500).json({ message: "Failed to fetch orders" });
  }
};



const generateOtp = () => {
  return Math.floor(1000 + Math.random() * 9000).toString();
};



   /* ===============================
   UPDATE ORDER STATUS (FIXED)
================================ */
const updateOrderStatus = async (req, res) => {
  try {
    console.log("📦 updateOrderStatus called with:", req.body);

    const vendorId = req.auth.id;
    const orderId = req.params.id;
    const { order_status, reason } = req.body;

    const STATUS_MAP = {
      pending: "Pending",
      accepted: "Accepted",
      preparing: "Preparing",
      out_for_delivery: "Out for Delivery",
      delivered: "Delivered",
      cancelled: "Cancelled",
    };

    const STATUS_FLOW = {
      pending: ["accepted", "cancelled"],
      accepted: ["preparing", "cancelled"],
      preparing: ["out_for_delivery"],
      out_for_delivery: ["delivered"],
    };

    const nextStatus = STATUS_MAP[order_status];

    if (!nextStatus) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const [[order]] = await db.query(
      `SELECT status FROM orders WHERE id = ? AND vendor_id = ?`,
      [orderId, vendorId]
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    const currentStatus = (order.status || "")
      .toLowerCase()
      .replaceAll(" ", "_");

    if (
      STATUS_FLOW[currentStatus] &&
      !STATUS_FLOW[currentStatus].includes(order_status)
    ) {
      return res.status(400).json({ message: "Invalid status flow" });
    }

    if (order_status === "cancelled" && !reason) {
      return res
        .status(400)
        .json({ message: "Cancellation reason required" });
    }

    /* ================= OTP ================= */

    let otp = null;

    if (order_status === "out_for_delivery") {
      otp = generateOtp();
      console.log("🔐 DELIVERY OTP:", otp);
    }

    /* ================= UPDATE STATUS ================= */

    await db.query(
      `UPDATE orders
       SET status = ?,
           delivery_otp = COALESCE(?, delivery_otp),
           otp_verified = 0
       WHERE id = ? AND vendor_id = ?`,
      [nextStatus, otp, orderId, vendorId]
    );

    /* ================= EARNING LOGIC ================= */

    if (nextStatus === "Delivered") {
      const [[orderData]] = await db.query(
        `SELECT item_total, delivery_charge,
                commission_percentage, vendor_earning
         FROM orders
         WHERE id = ?`,
        [orderId]
      );

      if (!orderData) {
        return res.status(404).json({ message: "Order not found" });
      }

      // 🛑 prevent duplicate earning
      if (Number(orderData.vendor_earning) > 0) {
        return res.json({ message: "Status updated" });
      }

      const itemTotal = Number(orderData.item_total || 0);
      const deliveryCharge = Number(orderData.delivery_charge || 0);
      const commissionPercent = Number(
        orderData.commission_percentage || 10
      );

      const adminCommission =
        (itemTotal * commissionPercent) / 100;

      const vendorEarning =
        itemTotal - adminCommission + deliveryCharge;

      await db.query(
        `UPDATE orders
         SET admin_commission = ?, vendor_earning = ?
         WHERE id = ?`,
        [adminCommission, vendorEarning, orderId]
      );
await db.query(
  `UPDATE orders
   SET settlement_date = DATE_ADD(NOW(), INTERVAL 2 DAY),
       settlement_status = 'Pending'
   WHERE id = ?`,
  [orderId]
);

      await db.query(
        `INSERT INTO vendor_wallet_transactions
         (vendor_id, order_id, type, amount, status,
          settlement_date, source, notes)
         SELECT ?, ?, 'ONLINE_EARNING', ?, 'Processing',
                DATE_ADD(NOW(), INTERVAL 2 DAY),
                'SYSTEM',
                CONCAT('Earning for order #', ?)
         FROM DUAL
         WHERE NOT EXISTS (
           SELECT 1 FROM vendor_wallet_transactions
           WHERE order_id = ?
           AND type = 'ONLINE_EARNING'
         )`,
        [vendorId, orderId, vendorEarning, orderId, orderId]
      );

      console.log("💰 EARNING CREATED");
    }

    /* ================= RESPONSE ================= */

    res.json({
      message: "Status updated",
      otp,
    });
  } catch (err) {
    console.error("UPDATE STATUS ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};


// 🔹 VERIFY DELIVERY OTP  👈 YAHAN PASTE KARO
const verifyDeliveryOtp = async (req, res) => {
  try {
    const vendorId = req.auth.id;
    const orderId = req.params.id;
    const { otp } = req.body;

    const [[order]] = await db.query(
      `SELECT delivery_otp FROM orders
       WHERE id = ? AND vendor_id = ?`,
      [orderId, vendorId]
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.delivery_otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    // ✅ mark delivered
    await db.query(
      `UPDATE orders
       SET status = 'Delivered',
           otp_verified = 1
       WHERE id = ? AND vendor_id = ?`,
      [orderId, vendorId]
    );

    // ✅ ADD THIS LINE (THIS IS THE MAIN THING)
    await earningService.handleDeliveredOrder(orderId);

    res.json({ message: "Order delivered successfully" });

  } catch (err) {
    console.error("VERIFY OTP ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};


// nbnb

const sendDeliveryOtp = async (req, res) => {
  try {

    console.log("🚀 SEND OTP API HIT");
    
    const vendorId = req.auth.id;

    const orderId = req.params.id;

    const otp = generateOtp();

    await db.query(
      `UPDATE orders
       SET delivery_otp = ?, otp_verified = 0
       WHERE id = ? AND vendor_id = ?`,
      [otp, orderId, vendorId]
    );

    // 🔥 PRINT OTP IN TERMINAL (FOR TESTING)
    console.log("📲 DELIVERY OTP for order", orderId, "=>", otp);

    res.json({ message: "OTP sent successfully" });
  } catch (err) {
    console.error("SEND OTP ERROR:", err);
    res.status(500).json({ message: "Failed to send OTP" });
  }
};



//     res.json({ message: "Order status updated successfully" });
//   } catch (err) {
//     console.error("❌ UPDATE ORDER STATUS ERROR:", err);
//     res.status(500).json({ message: "Failed to update order status" });

//   }

//      const generateOtp = () =>
//   Math.floor(1000 + Math.random() * 9000).toString();


// };




/* ===============================
   DELETE ORDER
================================ */
const deleteOrder = async (req, res) => {
  const { id } = req.params;

  await db.query("DELETE FROM orders WHERE id = ?", [id]);

  res.json({ message: "Order deleted" });
};

const cleanObject = (obj) => {
  return Object.fromEntries(
    Object.entries(obj).filter(([_, v]) => v !== undefined)
  );
};

const saveVendorProfile = async (req, res) => {
  try {
    const vendorId = req.auth?.id;

    if (!vendorId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    console.log("BODY 👉", req.body);
    console.log("LAT LNG 👉", req.body.latitude, req.body.longitude);

    const {
      shopName,
      ownerName,
      email,
      mobile,
      experience,
      description,
      fullAddress,
      location: detectedLocation,
      town,
      radius,
      pureVeg,
      jainFood,
      satvik,
      specialDiet,
      cuisine,
      onionGarlic,
      operatingDays,
      fssaiNumber,
      accountHolder,
      bankName,
      accountNumber,
      ifsc,
      branch,
      latitude,
      longitude,
      city,
      area,
      mealType
    } = req.body;

    /* ✅ PARSE MEAL TYPE */
    let parsedMealType = null;
    try {
      parsedMealType = mealType ? JSON.parse(mealType) : null;
    } catch {
      parsedMealType = null;
    }

    const location = detectedLocation || fullAddress || null;

    /* ================= FILES ================= */
    const files = req.files || {};

    const profileImage = files?.profileImage?.[0]?.path || null;
    const fssaiCert   = files?.fssaiCert?.[0]?.path || null;
    const gstCert     = files?.gstCert?.[0]?.path || null;
    const shopAct     = files?.shopAct?.[0]?.path || null;
    const aadhaarDoc  = files?.aadhaarDoc?.[0]?.path || null;
    const panDoc      = files?.panDoc?.[0]?.path || null;

    /* ================= PROFILE DATA ================= */
    let profileData = {
      vendor_id: vendorId,

      shop_name: shopName || null,
      owner_name: ownerName || null,
      email: email || null,
      mobile: mobile || null,
      experience: experience || null,
      description: description || null,

      profile_image: profileImage,

      location,
      town: town || null,
      service_radius: radius || null,

      /* ✅ SAVE LAT LNG IN PROFILE TABLE */
      latitude: latitude ? Number(latitude) : null,
      longitude: longitude ? Number(longitude) : null,

      pure_veg: pureVeg === "true" || pureVeg === true,
      jain_food: jainFood === "true" || jainFood === true,
      satvik: satvik === "true" || satvik === true,
      special_diet: specialDiet === "true" || specialDiet === true,

      meal_type: parsedMealType
        ? JSON.stringify(parsedMealType)
        : null,

      cuisine: cuisine || null,
      onion_garlic: onionGarlic || null,
      operating_days: operatingDays || null,

      fssai_number: fssaiNumber || null,
      fssai_certificate: fssaiCert,
      gst_certificate: gstCert,
      shop_act_license: shopAct,

      aadhaar_doc: aadhaarDoc,
      pan_doc: panDoc,

      account_holder: accountHolder || null,
      bank_name: bankName || null,
      account_number: accountNumber || null,
      ifsc_code: ifsc || null,
      branch_name: branch || null,
    };

    /* ✅ REMOVE ONLY UNDEFINED (NOT NULL) */
    profileData = Object.fromEntries(
      Object.entries(profileData).filter(([_, v]) => v !== undefined)
    );

    /* ================= INSERT / UPDATE PROFILE ================= */
    await db.query(
      `INSERT INTO vendor_profiles SET ?
       ON DUPLICATE KEY UPDATE ?`,
      [profileData, profileData]
    );

    /* ================= UPDATE MAIN VENDOR TABLE ================= */
    await db.query(
      `UPDATE vendors SET
        latitude = ?,
        longitude = ?,
        location = ?,
        city = ?,
        area = ?
       WHERE vendor_id = ?`,
      [
        latitude ? Number(latitude) : null,
        longitude ? Number(longitude) : null,
        location,
        city || null,
        area || null,
        vendorId
      ]
    );

    /* ================= RESET STATUS ================= */
    await db.query(
      `UPDATE vendors
       SET status = 'pending',
           reject_reason = NULL
       WHERE vendor_id = ?`,
      [vendorId]
    );

    res.json({
      success: true,
      message:
        "Profile submitted successfully. Waiting for admin approval.",
    });

  } catch (err) {
    console.error("❌ SAVE VENDOR PROFILE ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};






/* =================================================
   📊 GET VENDOR REPORTS
================================================= */
const getVendorReports = async (req, res) => {
  try {
    const vendorId = req.auth.id;

    if (!vendorId) {
      return res.status(401).json({ message: "Vendor not logged in" });
    }

    /* ======================
       TOTAL REVENUE
    ====================== */
    const [[revenueRow]] = await db.query(
      `
      SELECT COALESCE(SUM(total_amount),0) as revenue
      FROM orders
      WHERE vendor_id = ?
      AND status = 'Delivered'
      `,
      [vendorId]
    );

    /* ======================
       TOTAL ORDERS
    ====================== */
    const [[totalRow]] = await db.query(
      `SELECT COUNT(*) as totalOrders
       FROM orders
       WHERE vendor_id = ?`,
      [vendorId]
    );

    /* ======================
       PENDING ORDERS
    ====================== */
    const [[pendingRow]] = await db.query(
      `SELECT COUNT(*) as pendingOrders
       FROM orders
       WHERE vendor_id = ?
       AND status = 'Pending'`,
      [vendorId]
    );

    /* ======================
       COMPLETED ORDERS
    ====================== */
    const [[completedRow]] = await db.query(
      `SELECT COUNT(*) as completedOrders
       FROM orders
       WHERE vendor_id = ?
       AND status = 'Delivered'`,
      [vendorId]
    );

    /* ======================
       RECENT ORDERS
    ====================== */
    const [recentOrders] = await db.query(
      `
      SELECT
        o.id,
        u.name AS customer,
        o.status,
        o.total_amount AS amount
      FROM orders o
      LEFT JOIN users u ON u.id = o.user_id
      WHERE o.vendor_id = ?
      ORDER BY o.created_at DESC
      LIMIT 5
      `,
      [vendorId]
    );

    res.json({
      revenue: revenueRow.revenue || 0,
      totalOrders: totalRow.totalOrders || 0,
      pendingOrders: pendingRow.pendingOrders || 0,
      completedOrders: completedRow.completedOrders || 0,
      recentOrders: recentOrders || [],
    });

  } catch (err) {
    console.error("❌ GET VENDOR REPORTS ERROR:", err);
    res.status(500).json({ message: "Failed to load vendor reports" });
  }
};



//  jhjhrjhghehehjheh

/* =================================================
   💰 GET VENDOR PAYMENTS (ACCORDING TO YOUR TABLE)
================================================= */
const getVendorPayments = async (req, res) => {
  try {
    const vendorId = req.auth.id;


    if (!vendorId) {
      return res.status(401).json({ message: "Vendor not logged in" });
    }

    const [payments] = await db.query(
      `
      SELECT
        payment_id,
        order_id,
       customer_name,
        amount,
        vendor_earning,
        payment_method,
        payment_mode,
        payment_status,
        delivery_status,
        txn_id,
        address,
        DATE_FORMAT(paid_at, '%d %b %Y, %h:%i %p') AS paidAt,
        DATE_FORMAT(order_time, '%d %b %Y, %h:%i %p') AS orderTime
      FROM payments
      WHERE vendor_id = ?
      ORDER BY created_at DESC
      `,
      [vendorId]
    );

    res.json(payments);
  } catch (err) {
    console.error("❌ GET PAYMENTS ERROR:", err);
    res.status(500).json({ message: "Failed to fetch payments" });
  }
};
const getVendorEarningsDashboard = async (req, res) => {
  const vendorId = req.auth.id;

  const [[total]] = await db.query(`
    SELECT SUM(vendor_earning) totalEarned
    FROM orders
    WHERE vendor_id=? AND status='Delivered'
  `,[vendorId]);

  const [recentOrders] = await db.query(`
    SELECT id, total_amount, status, created_at
    FROM orders
    WHERE vendor_id=?
    ORDER BY created_at DESC
    LIMIT 5
  `,[vendorId]);

  const [weekly] = await db.query(`
    SELECT WEEK(created_at) week,
    SUM(vendor_earning) amount
    FROM orders
    WHERE vendor_id=? AND status='Delivered'
    GROUP BY week
  `,[vendorId]);

  res.json({
    totalEarned: total.totalEarned || 0,
    recentOrders,
    weekly
  });
};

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
  saveVendorProfile,
  getVendorReports,
  verifyDeliveryOtp,
  sendDeliveryOtp,
  getVendorPayments,
  getVendorEarningsDashboard,

};










// .fjnvkjdfnvkdnvdnknkvg

/* =================================================
   🔹 EXPORTS
================================================= */
// module.exports = {
//   vendorSignup,
//   vendorLogin,
//   vendorDashboard,
//   addMenu,
//   getVendorMenu,
//   deleteMenu,
//   getVendorOrders,
//   updateOrderStatus,
//   deleteOrder,
//   updateMenu,
//   saveVendorProfile, 
// };



// module.exports = {
//   vendorSignup,
//   vendorLogin,
//   vendorDashboard,
//   addMenu,
//   getVendorMenu,
//   deleteMenu,
//   getVendorOrders,
//   updateOrderStatus,
//   deleteOrder,
//   updateMenu,

//   // 🔥 ADD THIS LINE
//   saveVendorProfile
// };