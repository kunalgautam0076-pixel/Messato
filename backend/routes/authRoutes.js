// const express = require("express");
// const router = express.Router();

// const authController = require("../controllers/authController");
// const adminAuth = require("../middleware/adminAuth"); // ✅ REQUIRED

// /* ================= USER AUTH ================= */
// router.post("/signup", authController.signup);
// router.post("/login", authController.login);

// /* ================= VENDOR AUTH ================= */
// router.post("/vendor/signup", authController.vendorSignup);
// router.post("/vendor/login", authController.vendorLogin);

// /* ================= ADMIN : USERS ================= */
// // (already used in Users.jsx)

// router.put(
//   "/admin/users/:id/status",
//   adminAuth,
//   authController.updateUserStatus
// );

// /* ================= ADMIN : NOTIFICATIONS ================= */

// // 👉 get all notifications
// router.get(
//   "/admin/notifications",
//   adminAuth,
//   authController.getNotifications
// );

// // 👉 unread count (bell badge)
// router.get(
//   "/admin/notifications/count",
//   adminAuth,
//   authController.getNotificationCount
// );

// // 👉 mark single notification as read
// router.put(
//   "/admin/notifications/:id/read",
//   adminAuth,
//   authController.markNotificationRead
// );

// module.exports = router;


const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const adminAuth = require("../middleware/adminAuth"); // ✅ MUST exist

// 🔴 DEBUG (temporary – error pakadne ke liye)
console.log("authController keys:", Object.keys(authController));

/* ================= USER AUTH ================= */
router.post("/signup", authController.signup);
router.post("/login", authController.login);

/* ================= VENDOR AUTH ================= */
router.post("/vendor/signup", authController.vendorSignup);
router.post("/vendor/login", authController.vendorLogin);

/* ================= ADMIN : USER BLOCK ================= */
router.put(
  "/admin/users/:id/status",
  adminAuth,
  authController.updateUserStatus
);

/* ================= ADMIN : NOTIFICATIONS ================= */

// 👉 get all notifications
router.get(
  "/admin/notifications",
  adminAuth,
  authController.getNotifications
);

// 👉 unread count (bell badge)
router.get(
  "/admin/notifications/count",
  adminAuth,
  authController.getNotificationCount
);

// 👉 mark notification as read
router.put(
  "/admin/notifications/:id/read",
  adminAuth,
  authController.markNotificationRead
);

module.exports = router;
