const express = require("express");
const router = express.Router();
const { verifyUser } = require("../middleware/authMiddleware");
const {
  createOrder,
  verifyPayment,
} = require("../controllers/paymentController");

router.post("/create-order", verifyUser(), createOrder);
router.post("/verify", verifyUser(), verifyPayment);

module.exports = router;
// dhjshfgi
