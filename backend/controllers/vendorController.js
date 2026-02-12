
// const Vendor = require("../models/vendorModel");
// const bcrypt = require("bcryptjs");
// const jwt = require("jsonwebtoken");
// const db = require("../config/db");
// const cloudinary = require("../config/cloudinary");



// /* =================================================
//    🔹 VENDOR SIGNUP
// ================================================= */
// const vendorSignup = async (req, res) => {
//   try {
//     const { shopName, ownerName, email, phone, location, password } = req.body;

//     if (!shopName || !ownerName || !email || !phone || !location || !password) {
//       return res.status(400).json({ message: "All fields required" });
//     }

//     await Vendor.createVendor({
//       shopName,
//       ownerName,
//       email: email.trim().toLowerCase(),
//       phone,
//       location,
//       password,
//     });

//     return res.status(201).json({
//       success: true,
//       message: "Vendor registered successfully",
//     });
//   } catch (err) {
//     console.error("❌ VENDOR SIGNUP ERROR:", err);

//     if (err.message === "VENDOR_EXISTS") {
//       return res.status(400).json({ message: "Vendor already exists" });
//     }

//     return res.status(500).json({ message: "Signup failed" });
//   }
// };

// /* =================================================
//    🔹 VENDOR LOGIN
// ================================================= */
// /* =================================================
//    🔹 VENDOR LOGIN (FIXED)
// ================================================= */
// /* =================================================
//    🔹 VENDOR LOGIN (FINAL FIXED)
// ================================================= */
// const vendorLogin = async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     if (!email || !password) {
//       return res.status(400).json({ message: "Email and password required" });
//     }

//     const normalizedEmail = email.trim().toLowerCase();
//     const vendor = await Vendor.findVendorByEmail(normalizedEmail);

//     if (!vendor) {
//       return res.status(404).json({ message: "Vendor not found" });
//     }

//     const isMatch = await bcrypt.compare(password, vendor.password);
//     if (!isMatch) {
//       return res.status(401).json({ message: "Wrong password" });
//     }

//     // ✅ FIXED SESSION
//     req.session.vendor = {
//       id: vendor.vendor_id,
//       role: "vendor",
//     };

//     const token = jwt.sign(
//       { id: vendor.vendor_id, role: "vendor" },
//       process.env.JWT_SECRET,
//       { expiresIn: "1d" }
//     );

//     return res.json({
//       success: true,
//       message: "Login successful",
//       token,
//       vendor: {
//         id: vendor.vendor_id,
//         shopName: vendor.shop_name,
//         ownerName: vendor.owner_name,
//         email: vendor.email,
//         status: vendor.status,
//       },
//     });
//   } catch (err) {
//     console.error("❌ VENDOR LOGIN ERROR:", err);
//     return res.status(500).json({ message: "Login failed" });
//   }
// };


// /* =================================================
//    🔹 VENDOR DASHBOARD
// ================================================= */
// // const vendorDashboard = async (req, res) => {
// //   try {
// //     const addMenu = async (req, res) => {
// //   const vendorId = req.session.user?.id;
// //   console.log(req.body); // yahan allowed hai
// // };

// // const db = require("../config/db"); // MySQL pool

// const vendorDashboard = async (req, res) => {
//   try {
//     const vendorId = req.vendor.id;

//     /* ======================
//        TOTAL ORDERS
//     ====================== */
//     const [orderRows] = await db.promise().query(
//       "SELECT COUNT(*) AS totalOrders FROM orders WHERE vendor_id = ?",
//       [vendorId]
//     );
//     const totalOrders = orderRows[0]?.totalOrders || 0;

//     /* ======================
//        ORDER STATUS COUNTS
//     ====================== */
//     const [statusRows] = await db.promise().query(
//       `
//       SELECT status, COUNT(*) AS count
//       FROM orders
//       WHERE vendor_id = ?
//       GROUP BY status
//       `,
//       [vendorId]
//     );

//     const orderStatus = {};
//     let delivered = 0;
//     let pending = 0;

//     statusRows.forEach((row) => {
//       orderStatus[row.status] = row.count;
//       if (row.status.toLowerCase() === "delivered") delivered = row.count;
//       if (row.status.toLowerCase() === "pending") pending = row.count;
//     });

//     /* ======================
//        TOTAL REVENUE
//     ====================== */
//     const [revenueRows] = await db.promise().query(
//       `
//       SELECT SUM(total_amount) AS revenue
//       FROM orders
//       WHERE vendor_id = ?
//       AND status = 'delivered'
//       `,
//       [vendorId]
//     );
//     const revenue = revenueRows[0]?.revenue || 0;

//     /* ======================
//        ORDERS BY DATE
//     ====================== */
//     const [ordersByDate] = await db.promise().query(
//       `
//       SELECT DATE(created_at) AS day, COUNT(*) AS orders
//       FROM orders
//       WHERE vendor_id = ?
//       GROUP BY DATE(created_at)
//       ORDER BY day ASC
//       LIMIT 7
//       `,
//       [vendorId]
//     );

//     const ordersByTime = {};
//     ordersByDate.forEach((row) => {
//       const label = new Date(row.day).toLocaleDateString("en-IN", {
//         day: "2-digit",
//         month: "short",
//       });
//       ordersByTime[label] = row.orders;
//     });


//     /* ======================
//    MONTHLY REVENUE (LINE CHART)
// ====================== */
// const [monthlyRevenueRows] = await db.promise().query(
//   `
//   SELECT 
//   DATE_FORMAT(created_at, '%Y-%m') AS month_key,
//   DATE_FORMAT(created_at, '%b %Y') AS month,
//   SUM(total_amount) AS revenue
// FROM orders
// WHERE vendor_id = ?
//   AND status = 'delivered'
//   AND created_at >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
// GROUP BY month_key, month
// ORDER BY month_key ASC;

//   `,
//   [vendorId]
// );

// const monthlyRevenue = monthlyRevenueRows.map(row => ({
//   month: row.month,
//   revenue: Number(row.revenue),
// }));



    

//     /* ======================
//        LATEST REVIEWS
//     ====================== */
//     const [reviews] = await db.promise().query(
//       `
//       SELECT r.rating, r.comment, u.name AS user_name
//       FROM reviews r
//       JOIN users u ON u.id = r.user_id
//       WHERE r.vendor_id = ?
//       ORDER BY r.created_at DESC
//       LIMIT 5
//       `,
//       [vendorId]
//     );

//     res.json({
//   totalOrders,
//   delivered,
//   pending,
//   revenue,
//   orderStatus,
//   ordersByTime,
//   monthlyRevenue, // 👈 YE LINE ADD KARO
//   reviews,
// });

//   } catch (error) {
//     console.error("Vendor Dashboard Error:", error);
//     res.status(500).json({ message: "Dashboard fetch failed" });
//   }
// };






// /* =================================================
//    🔹 ADD MENU (FIXED: CLOUDINARY + DB)
// ================================================= */




// const addMenu = async (req, res) => {
//   try {
//     const vendorId = req.vendor.id;

//     console.log("REQ BODY 👉", req.body);
// console.log("LAT 👉", req.body.latitude);
// console.log("LONG 👉", req.body.longitude);
// console.log("LAT:", req.body.latitude);

//     if (!vendorId) {
//       return res.status(401).json({ message: "Vendor not logged in" });
//     }

//     // ✅ latitude & longitude ADD kiya
//     const {
//       name,
//       price,
//       cuisine,
//       mealType,
//       foodType,
//       latitude,
//       longitude,
//     } = req.body;

//     if (!name || !price || !mealType) {
//       return res.status(400).json({ message: "Missing required fields" });
//     }

//     if (!req.file) {
//       return res.status(400).json({ message: "Image is required" });
//     }

//     // 🔹 Upload image to Cloudinary
//     const result = await cloudinary.uploader.upload(req.file.path);

//     // 🔹 Insert menu into DB (latitude & longitude ADD)
//     await db.promise().query(
//       `INSERT INTO menu 
//        (vendor_id, name, price, cuisine, meal_type, food_type, image, latitude, longitude) 
//        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
//       [
//         vendorId,
//         name,
//         price,
//         cuisine,
//         mealType,
//         foodType,
//         result.secure_url,
//         latitude || null,   // ✅ safe insert
//         longitude || null,  // ✅ safe insert
//       ]
//     );

//     return res.status(201).json({
//       success: true,
//       message: "Menu added successfully",
//     });
//   } catch (err) {
//     console.error("❌ ADD MENU ERROR:", err);
//     return res.status(500).json({ message: "Failed to add menu" });
//   }
// };


// /* =================================================
//    🔹 GET VENDOR MENU
// ================================================= */
// const getVendorMenu = async (req, res) => {
//   try {
//     const vendorId = req.vendor.id;


//     if (!vendorId) {
//       return res.status(401).json({ message: "Vendor not logged in" });
//     }

//     const [menu] = await db.promise().query(
//       `SELECT * FROM menu WHERE vendor_id = ? ORDER BY created_at DESC`,
//       [vendorId]
//     );

//     return res.json(menu);
//   } catch (err) {
//     console.error("❌ FETCH MENU ERROR:", err);
//     return res.status(500).json({ message: "Failed to fetch menu" });
//   }
// };



// // [[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]

// const updateMenu = async (req, res) => {
//   try {
// const vendorId = req.vendor.id;

//     const { id } = req.params;

//     if (!vendorId) {
//       return res.status(401).json({ message: "Vendor not logged in" });
//     }

//     const {
//       name,
//       price,
//       cuisine,
//       foodType,
//       mealType,
//     } = req.body;

//     let imageUrl = null;

//     // Image optional
//     if (req.file) {
//       const result = await cloudinary.uploader.upload(req.file.path);
//       imageUrl = result.secure_url;
//     }

//     const [resultDb] = await db.promise().query(
//       `
//       UPDATE menu
//       SET 
//         name = ?,
//         price = ?,
//         cuisine = ?,
//         food_type = ?,
//         meal_type = ?,
//         image = COALESCE(?, image)
//       WHERE id = ? AND vendor_id = ?
//       `,
//       [
//         name,
//         price,
//         cuisine,
//         foodType,
//         mealType,
//         imageUrl,
//         id,
//         vendorId,
//       ]
//     );

//     if (resultDb.affectedRows === 0) {
//       return res.status(404).json({ message: "Menu not found" });
//     }

//     return res.json({
//       success: true,
//       message: "Menu updated successfully",
//     });
//   } catch (err) {
//     console.error("❌ UPDATE MENU ERROR:", err);
//     return res.status(500).json({ message: "Failed to update menu" });
//   }
// };
 
  
   


// // ]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]

// /* =================================================
//    🔹 DELETE MENU
// ================================================= */
// const deleteMenu = async (req, res) => {
//   try {
//     const vendorId = req.vendor.id;

//     const { id } = req.params;

//     if (!vendorId) {
//       return res.status(401).json({ message: "Vendor not logged in" });
//     }

//     await db.promise().query(
//       `DELETE FROM menu WHERE id = ? AND vendor_id = ?`,
//       [id, vendorId]
//     );

//     return res.json({ message: "Menu deleted successfully" });
//   } catch (err) {
//     console.error("❌ DELETE MENU ERROR:", err);
//     return res.status(500).json({ message: "Failed to delete menu" });
//   }
// };
  
// // 987868756656545434

// const getVendorOrders = async (req, res) => {
//   try {
//     const vendorId = req.vendor?.id;

// if (!vendorId) {
//   return res.status(401).json({ message: "Vendor not logged in" });
// }


//     const [orders] = await db.promise().query(
//       `
//       SELECT
//         o.id,
//         o.user_id,
//         o.vendor_id,
//         LOWER(o.meal_time) AS meal_type,
//         o.status AS order_status,      -- ✅ ALIAS FIX
//         o.payment_status,
//         o.total_amount AS amount,
//         o.address,
//         o.reject_reason,
//         o.created_at,
//         u.name AS user_name
//       FROM orders o
//       LEFT JOIN users u ON u.id = o.user_id
//       WHERE o.vendor_id = ?
//       ORDER BY o.created_at DESC
//       `,
//       [vendorId]
//     );

//     return res.json(orders);
//   } catch (err) {
//     console.error("❌ GET VENDOR ORDERS ERROR:", err);
//     return res.status(500).json({ message: "Failed to fetch orders" });
//   }
// };





//    /* ===============================
//    UPDATE ORDER STATUS (FIXED)
// ================================ */
// const updateOrderStatus = async (req, res) => {
//   try {
//     const vendorId = req.vendor.id;
//     const orderId = req.params.id;
//     const { order_status, reason } = req.body;

//     const nextStatus = order_status.toLowerCase();

//     const STATUS_FLOW = {
//       pending: ["accepted", "cancelled"],
//       accepted: ["preparing", "cancelled"],
//       preparing: ["delivered"],
//       delivered: [],
//       cancelled: [],
//     };

//     const [[order]] = await db.promise().query(
//       `SELECT status FROM orders WHERE id = ? AND vendor_id = ?`,
//       [orderId, vendorId]
//     );

//     if (!order) {
//       return res.status(404).json({ message: "Order not found" });
//     }

//     const currentStatus = order.status.toLowerCase();

//     if (!STATUS_FLOW[currentStatus]?.includes(nextStatus)) {
//       return res.status(400).json({
//         message: `Invalid status change from ${currentStatus} to ${nextStatus}`,
//       });
//     }

//     if (nextStatus === "cancelled" && !reason) {
//       return res
//         .status(400)
//         .json({ message: "Cancellation reason required" });
//     }

//     await db.promise().query(
//       `UPDATE orders SET status = ?, reject_reason = ? WHERE id = ? AND vendor_id = ?`,
//       [nextStatus, reason || null, orderId, vendorId]
//     );

//     res.json({ message: "Order status updated successfully" });
//   } catch (err) {
//     console.error("❌ UPDATE ORDER STATUS ERROR:", err);
//     res.status(500).json({ message: "Failed to update order status" });
//   }
// };





// /* ===============================
//    DELETE ORDER
// ================================ */
// const deleteOrder = async (req, res) => {
//   const { id } = req.params;

//   await db.promise().query("DELETE FROM orders WHERE id = ?", [id]);

//   res.json({ message: "Order deleted" });
// };

// // jvnjdvjdjvndfjvndjnbvndfbmndfvmnd

//      /* =================================================
//    🔹 SAVE / UPDATE VENDOR SHOP PROFILE  ✅ NEW
// ================================================= */
// const saveVendorProfile = async (req, res) => {


//   console.log("========== VENDOR PROFILE API HIT ==========");
//   console.log("SESSION USER:", req.vendor.id);
//   console.log("REQ BODY:", req.body);
//   console.log("REQ FILES:", req.files);

//   try {
//     const vendorId = req.vendor.id;


//     if (!vendorId) {
//       return res.status(401).json({ message: "Unauthorized" });
//     }

//     const {
//       shopName,
//       ownerName,
//       email,
//       mobile,
//       experience,
//       description,
//       location,
//       town,
//       radius,
//       pureVeg,
//       jainFood,
//       satvik,
//       specialDiet,
//       cuisine,
//       onionGarlic,
//       operatingDays,
//       fssaiNumber,
//       accountHolder,
//       bankName,
//       accountNumber,
//       ifsc,
//       branch,
//     } = req.body;

//     const files = req.files || {};

//     const profileImage = files.profileImage?.[0]?.path || null;
//     const fssaiCert = files.fssaiCert?.[0]?.path || null;
//     const gstCert = files.gstCert?.[0]?.path || null;
//     const shopAct = files.shopAct?.[0]?.path || null;

//     const sql = `
//       INSERT INTO vendor_profiles (
//         vendor_id, shop_name, owner_name, email, mobile, experience, description,
//         profile_image, location, town, service_radius,
//         pure_veg, jain_food, satvik, special_diet,
//         cuisine, onion_garlic, operating_days,
//         fssai_number, fssai_certificate, gst_certificate, shop_act_license,
//         account_holder, bank_name, account_number, ifsc_code, branch_name
//       )
//       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
//       ON DUPLICATE KEY UPDATE
//         shop_name = VALUES(shop_name),
//         owner_name = VALUES(owner_name),
//         email = VALUES(email),
//         mobile = VALUES(mobile),
//         experience = VALUES(experience),
//         description = VALUES(description),
//         profile_image = COALESCE(VALUES(profile_image), profile_image),
//         location = VALUES(location),
//         town = VALUES(town),
//         service_radius = VALUES(service_radius),
//         pure_veg = VALUES(pure_veg),
//         jain_food = VALUES(jain_food),
//         satvik = VALUES(satvik),
//         special_diet = VALUES(special_diet),
//         cuisine = VALUES(cuisine),
//         onion_garlic = VALUES(onion_garlic),
//         operating_days = VALUES(operating_days),
//         fssai_number = VALUES(fssai_number),
//         fssai_certificate = COALESCE(VALUES(fssai_certificate), fssai_certificate),
//         gst_certificate = COALESCE(VALUES(gst_certificate), gst_certificate),
//         shop_act_license = COALESCE(VALUES(shop_act_license), shop_act_license),
//         account_holder = VALUES(account_holder),
//         bank_name = VALUES(bank_name),
//         account_number = VALUES(account_number),
//         ifsc_code = VALUES(ifsc_code),
//         branch_name = VALUES(branch_name)
//     `;

//     const values = [
//       vendorId,
//       shopName,
//       ownerName,
//       email,
//       mobile,
//       experience,
//       description,
//       profileImage,
//       location,
//       town,
//       radius,
//       pureVeg === "true" || pureVeg === true,
//       jainFood === "true" || jainFood === true,
//       satvik === "true" || satvik === true,
//       specialDiet === "true" || specialDiet === true,
//       cuisine,
//       onionGarlic,
//       operatingDays,
//       fssaiNumber,
//       fssaiCert,
//       gstCert,
//       shopAct,
//       accountHolder,
//       bankName,
//       accountNumber,
//       ifsc,
//       branch,
//     ];

//     await db.query(sql, values);

//     res.json({ success: true, message: "Vendor profile saved successfully" });
//   } catch (err) {
//     console.error("❌ SAVE VENDOR PROFILE ERROR:", err);
//     res.status(500).json({ message: "Failed to save vendor profile" });
//   }
// };



// //  jhjhrjhghehehjheh
// const getVendorPayments = async (req, res) => {
//   try {
//     const vendorId = req.vendor?.id;

//     if (!vendorId) {
//       return res.status(401).json({ message: "Vendor not logged in" });
//     }

//     const page = parseInt(req.query.page) || 1;
//     const limit = parseInt(req.query.limit) || 10;
//     const offset = (page - 1) * limit;

//     // 🔥 Paginated payments
//     const [payments] = await db.promise().query(
//   `
//   SELECT
//     p.payment_id,
//     p.order_id,
//     u.name AS customer_name,
//     p.amount,
//     p.payment_method,
//     p.payment_mode,
//     p.payment_status,
//     p.txn_id,
//     p.address,
//     DATE_FORMAT(p.paid_at, '%d %b %Y, %h:%i %p') AS paidAt
//   FROM payments p
//   LEFT JOIN users u ON p.user_id = u.id
//   WHERE p.vendor_id = ?
//   ORDER BY p.created_at DESC
//   LIMIT ? OFFSET ?
//   `,
//   [vendorId, limit, offset]
// );


//     // 🔥 Total Orders
//     const [[{ totalOrders }]] = await db.promise().query(
//       `SELECT COUNT(*) as totalOrders FROM orders WHERE vendor_id = ?
// `,
//       [vendorId]
//     );

//     // 🔥 Total Earnings (Paid only)
//     const [[{ totalEarnings }]] = await db.promise().query(
//       `
//       SELECT SUM(amount) as totalEarnings
//       FROM payments
//       WHERE vendor_id = ? AND payment_status = 'Paid'
//       `,
//       [vendorId]
//     );

//     // 🔥 Pending Amount
//     const [[{ totalPending }]] = await db.promise().query(
//       `
//       SELECT SUM(amount) as totalPending
//       FROM payments
//       WHERE vendor_id = ? AND payment_status != 'Paid'
//       `,
//       [vendorId]
//     );

//     res.json({
//       payments,
//       totalOrders: totalOrders || 0,
//       totalEarnings: totalEarnings || 0,
//       totalPending: totalPending || 0,
//       currentPage: page,
//       totalPages: Math.ceil(totalOrders / limit),
//     });

//   } catch (err) {
//     console.error("GET PAYMENTS ERROR:", err);
//     res.status(500).json({ message: "Failed to fetch payments" });
//   }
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
//   saveVendorProfile,

// };






// // .fjnvkjdfnvkdnvdnknkvg

// /* =================================================
//    🔹 EXPORTS
// ================================================= */
// // module.exports = {
// //   vendorSignup,
// //   vendorLogin,
// //   vendorDashboard,
// //   addMenu,
// //   getVendorMenu,
// //   deleteMenu,
// //   getVendorOrders,
// //   updateOrderStatus,
// //   deleteOrder,
// //   updateMenu,
// //   saveVendorProfile, 
// // };



// // module.exports = {
// //   vendorSignup,
// //   vendorLogin,
// //   vendorDashboard,
// //   addMenu,
// //   getVendorMenu,
// //   deleteMenu,
// //   getVendorOrders,
// //   updateOrderStatus,
// //   deleteOrder,
// //   updateMenu,

// //   // 🔥 ADD THIS LINE
// //   saveVendorProfile
// // };







const Vendor = require("../models/vendorModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");
const cloudinary = require("../config/cloudinary");
const { verify } = require("crypto");

const generateOtp = () =>
  Math.floor(1000 + Math.random() * 9000).toString();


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

    const normalizedEmail = email.trim().toLowerCase();
    const vendor = await Vendor.findVendorByEmail(normalizedEmail);

    if (!vendor) {
      return res.status(404).json({ message: "Vendor not found" });
    }

    const isMatch = await bcrypt.compare(password, vendor.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Wrong password" });
    }

    // ✅ FIXED SESSION
    req.session.vendor = {
      id: vendor.vendor_id,
      role: "vendor",
    };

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
// const vendorDashboard = async (req, res) => {
//   try {
//     const addMenu = async (req, res) => {
//   const vendorId = req.session.user?.id;
//   console.log(req.body); // yahan allowed hai
// };

const vendorDashboard = async (req, res) => {
  try {
   const vendorId = req.auth.id;


    if (!vendorId) {
      return res.status(401).json({ message: "Vendor not logged in" });
    }

    /* ======================
       TOTAL ORDERS
    ====================== */
    const [totalRows] = await db.query(
      `SELECT COUNT(*) as totalOrders
       FROM orders
       WHERE vendor_id = ?`,
      [vendorId]
    );

    const totalOrders = totalRows[0].totalOrders || 0;

    /* ======================
       STATUS COUNTS
    ====================== */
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

    /* ======================
       TOTAL REVENUE
    ====================== */
    const [revenueRows] = await db.query(
      `SELECT COALESCE(SUM(total_amount),0) as revenue
       FROM orders
       WHERE vendor_id = ?
       AND status = 'Delivered'`,
      [vendorId]
    );

    const revenue = revenueRows[0].revenue || 0;

    /* ======================
       ORDERS BY DATE (LAST 7 DAYS)
    ====================== */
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

    /* ======================
       MONTHLY REVENUE
    ====================== */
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

const monthlyRevenue = monthlyRevenueRows.map(row => ({
  month: row.month,
  revenue: Number(row.revenue),
}));



    

    /* ======================
       LATEST REVIEWS
    ====================== */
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
      reviews: [],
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
   const vendorId = req.auth.id;

    console.log("REQ BODY 👉", req.body);
console.log("LAT 👉", req.body.latitude);
console.log("LONG 👉", req.body.longitude);
console.log("LAT:", req.body.latitude);

    if (!vendorId) {
      return res.status(401).json({ message: "Vendor not logged in" });
    }

    // ✅ latitude & longitude ADD kiya
    const {
      name,
      price,
      cuisine,
      mealType,
      foodType,
      latitude,
      longitude,
    } = req.body;

    if (!name || !price || !mealType) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "Image is required" });
    }

    // 🔹 Upload image to Cloudinary
    const result = await cloudinary.uploader.upload(req.file.path);

    // 🔹 Insert menu into DB (latitude & longitude ADD)
    await db.query(
      `INSERT INTO menu 
       (vendor_id, name, price, cuisine, meal_type, food_type, image, latitude, longitude) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        vendorId,
        name,
        price,
        cuisine,
        mealType,
        foodType,
        result.secure_url,
        latitude || null,   // ✅ safe insert
        longitude || null,  // ✅ safe insert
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
   const vendorId = req.auth.id;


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

    const currentStatus = order.status
      .toLowerCase()
      .replaceAll(" ", "_");

    if (
      STATUS_FLOW[currentStatus] &&
      !STATUS_FLOW[currentStatus].includes(order_status)
    ) {
      return res.status(400).json({ message: "Invalid status flow" });
    }

    if (order_status === "cancelled" && !reason) {
      return res.status(400).json({ message: "Cancellation reason required" });
    }

// ✅ OTP GENERATION
let otp = null;
if (order_status === "out_for_delivery") {
  otp = generateOtp();
  console.log("🔐 DELIVERY OTP:", otp);
}

    await db.promise().query(
      `UPDATE orders
       SET status = ?,
           delivery_otp = COALESCE(?, delivery_otp),
           otp_verified = 0
       WHERE id = ? AND vendor_id = ?`,
      [nextStatus, otp, orderId, vendorId]
    );

    res.json({
      message: "Status updated",
      otp, // returned for testing (later SMS)
    });

  } catch (err) {
    console.error("UPDATE STATUS ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};


// 🔹 VERIFY DELIVERY OTP  👈 YAHAN PASTE KARO
const verifyDeliveryOtp = async (req, res) => {
  try {
    const vendorId = req.vendor.id;
    const orderId = req.params.id;
    const { otp } = req.body;

    const [[order]] = await db.promise().query(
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

    await db.query(
      `UPDATE orders
       SET status = 'Delivered',
           otp_verified = 1
       WHERE id = ? AND vendor_id = ?`,
      [orderId, vendorId]
    );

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
    
    const vendorId = req.vendor.id;
    const orderId = req.params.id;

    const otp = generateOtp();

    await db.promise().query(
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

// jvnjdvjdjvndfjvndjnbvndfbmndfvmnd

     /* =================================================
   🔹 SAVE / UPDATE VENDOR SHOP PROFILE  ✅ NEW
================================================= */
const saveVendorProfile = async (req, res) => {


  console.log("========== VENDOR PROFILE API HIT ==========");
  console.log("SESSION USER:", req.auth.id);
  console.log("REQ BODY:", req.body);
  console.log("REQ FILES:", req.files);

  try {
   const vendorId = req.auth.id;


    if (!vendorId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const {
      shopName,
      ownerName,
      email,
      mobile,
      experience,
      description,
      location,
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
    } = req.body;

    const files = req.files || {};

    const profileImage = files.profileImage?.[0]?.path || null;
    const fssaiCert = files.fssaiCert?.[0]?.path || null;
    const gstCert = files.gstCert?.[0]?.path || null;
    const shopAct = files.shopAct?.[0]?.path || null;

    const sql = `
      INSERT INTO vendor_profiles (
        vendor_id, shop_name, owner_name, email, mobile, experience, description,
        profile_image, location, town, service_radius,
        pure_veg, jain_food, satvik, special_diet,
        cuisine, onion_garlic, operating_days,
        fssai_number, fssai_certificate, gst_certificate, shop_act_license,
        account_holder, bank_name, account_number, ifsc_code, branch_name
      )
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
      ON DUPLICATE KEY UPDATE
        shop_name = VALUES(shop_name),
        owner_name = VALUES(owner_name),
        email = VALUES(email),
        mobile = VALUES(mobile),
        experience = VALUES(experience),
        description = VALUES(description),
        profile_image = COALESCE(VALUES(profile_image), profile_image),
        location = VALUES(location),
        town = VALUES(town),
        service_radius = VALUES(service_radius),
        pure_veg = VALUES(pure_veg),
        jain_food = VALUES(jain_food),
        satvik = VALUES(satvik),
        special_diet = VALUES(special_diet),
        cuisine = VALUES(cuisine),
        onion_garlic = VALUES(onion_garlic),
        operating_days = VALUES(operating_days),
        fssai_number = VALUES(fssai_number),
        fssai_certificate = COALESCE(VALUES(fssai_certificate), fssai_certificate),
        gst_certificate = COALESCE(VALUES(gst_certificate), gst_certificate),
        shop_act_license = COALESCE(VALUES(shop_act_license), shop_act_license),
        account_holder = VALUES(account_holder),
        bank_name = VALUES(bank_name),
        account_number = VALUES(account_number),
        ifsc_code = VALUES(ifsc_code),
        branch_name = VALUES(branch_name)
    `;

    const values = [
      vendorId,
      shopName,
      ownerName,
      email,
      mobile,
      experience,
      description,
      profileImage,
      location,
      town,
      radius,
      pureVeg === "true" || pureVeg === true,
      jainFood === "true" || jainFood === true,
      satvik === "true" || satvik === true,
      specialDiet === "true" || specialDiet === true,
      cuisine,
      onionGarlic,
      operatingDays,
      fssaiNumber,
      fssaiCert,
      gstCert,
      shopAct,
      accountHolder,
      bankName,
      accountNumber,
      ifsc,
      branch,
    ];

    await db.query(sql, values);

    res.json({ success: true, message: "Vendor profile saved successfully" });
  } catch (err) {
    console.error("❌ SAVE VENDOR PROFILE ERROR:", err);
    res.status(500).json({ message: "Failed to save vendor profile" });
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

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    // 🔥 Paginated payments
    const [payments] = await db.query(
  `
  SELECT
    p.payment_id,
    p.order_id,
    u.name AS customer_name,
    p.amount,
    p.payment_method,
    p.payment_mode,
    p.payment_status,
    p.txn_id,
    p.address,
    DATE_FORMAT(p.paid_at, '%d %b %Y, %h:%i %p') AS paidAt
  FROM payments p
  LEFT JOIN users u ON p.user_id = u.id
  WHERE p.vendor_id = ?
  ORDER BY p.created_at DESC
  LIMIT ? OFFSET ?
  `,
  [vendorId, limit, offset]
);


    // 🔥 Total Orders
    const [[{ totalOrders }]] = await db.query(
      `SELECT COUNT(*) as totalOrders FROM orders WHERE vendor_id = ?
`,
      [vendorId]
    );

    const summary = summaryRows[0];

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
      revenue: summary.revenue || 0,
      totalOrders: summary.totalOrders || 0,
      pendingOrders: summary.pendingOrders || 0,
      completedOrders: summary.completedOrders || 0,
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
    const vendorId = req.vendor?.id;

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