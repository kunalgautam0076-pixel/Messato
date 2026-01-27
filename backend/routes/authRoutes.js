// // const express = require("express");
// // const router = express.Router();

// // const authController = require("../controllers/authController");
// // const adminAuth = require("../middleware/adminAuth"); // ✅ REQUIRED

// // /* ================= USER AUTH ================= */
// // router.post("/signup", authController.signup);
// // router.post("/login", authController.login);

// // /* ================= VENDOR AUTH ================= */
// // router.post("/vendor/signup", authController.vendorSignup);
// // router.post("/vendor/login", authController.vendorLogin);

// // /* ================= ADMIN : USERS ================= */
// // // (already used in Users.jsx)

// // router.put(
// //   "/admin/users/:id/status",
// //   adminAuth,
// //   authController.updateUserStatus
// // );

// // /* ================= ADMIN : NOTIFICATIONS ================= */

// // // 👉 get all notifications
// // router.get(
// //   "/admin/notifications",
// //   adminAuth,
// //   authController.getNotifications
// // );

// // // 👉 unread count (bell badge)
// // router.get(
// //   "/admin/notifications/count",
// //   adminAuth,
// //   authController.getNotificationCount
// // );

// // // 👉 mark single notification as read
// // router.put(
// //   "/admin/notifications/:id/read",
// //   adminAuth,
// //   authController.markNotificationRead
// // );

// // module.exports = router;


// const express = require("express");
// const router = express.Router();

// const vendorController = require("../controllers/vendorController");

// const authController = require("../controllers/authController");

// const { verifyUser } = require("../middleware/authMiddleware");

// const adminAuth = require("../middleware/adminAuth"); // ✅ MUST exist

// // 🔴 DEBUG (temporary – error pakadne ke liye)
// console.log("authController keys:", Object.keys(authController));

// /* ================= USER AUTH ================= */
// router.post("/signup", authController.signup);
// router.post("/login", authController.login);

// /* ================= VENDOR AUTH ================= */
// router.post("/vendor/signup", authController.vendorSignup);
// router.post("/vendor/login", authController.vendorLogin);



// // SAVE / UPDATE VENDOR PROFILE
// // router.post("/profile", verifyUser(), vendorController.saveProfile);

// // GET VENDOR PROFILE
// // router.get("/profile", verifyUser(), vendorController.getProfile);

// /* ================= ADMIN : USER BLOCK ================= */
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

// // 👉 mark notification as read
// router.put(
//   "/admin/notifications/:id/read",
//   adminAuth,
//   authController.markNotificationRead
// );


// module.exports = router;















const express = require("express");
const router = express.Router();

// Controllers
const authController = require("../controllers/authController");
const vendorController = require("../controllers/vendorController");

// Middlewares
const { verifyUser } = require("../middleware/authMiddleware");
const adminAuth = require("../middleware/adminAuth");

/* ================= USER AUTH ================= */
router.post("/signup", authController.signup);
router.post("/login", authController.login);

/* ================= VENDOR AUTH ================= */
router.post("/vendor/signup", authController.vendorSignup);
router.post("/vendor/login", authController.vendorLogin);

/* ================= VENDOR PROFILE ================= */
// 🔒 Protected routes (vendor must be logged in)
router.post(
  "/vendor/profile",
  verifyUser,
  vendorController.saveProfile
);

router.get(
  "/vendor/profile",
  verifyUser,
  vendorController.getProfile
);

/* ================= ADMIN : USER MANAGEMENT ================= */
router.put(
  "/admin/users/:id/status",
  adminAuth,
  authController.updateUserStatus
);

/* ================= ADMIN : NOTIFICATIONS ================= */
router.get(
  "/admin/notifications",
  adminAuth,
  authController.getNotifications
);

router.get(
  "/admin/notifications/count",
  adminAuth,
  authController.getNotificationCount
);

router.put(
  "/admin/notifications/:id/read",
  adminAuth,
  authController.markNotificationRead
);

module.exports = router;
