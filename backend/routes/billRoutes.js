const express = require("express");
const router = express.Router();
const db = require("../config/db");
const { generateBill } = require("../controllers/billController");
const sendWhatsApp = require("../utils/sendWhatsApp");

/* =========================
   📄 GET ALL BILLS (ADMIN)
========================= */
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.promise().query(`
      SELECT * FROM bills ORDER BY created_at DESC
    `);

    res.json(rows);
  } catch (err) {
    console.error("Fetch Bills Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});


/* =========================
   🧾 GENERATE BILL
========================= */
router.post("/generate/:orderId", generateBill);

/* =========================
   📤 SEND WHATSAPP BILL
========================= */
router.post("/:billId/send", async (req, res) => {
  try {
    const { billId } = req.params;

    const [[bill]] = await db.promise().query(`
  SELECT b.*, u.user_number
  FROM bills b
  JOIN users u ON b.user_id = u.id
  WHERE b.id = ?
`, [billId]);


    if (!bill) {
      return res.status(404).json({ message: "Bill not found" });
    }

    await sendWhatsApp(
      bill.user_number,
      `Download Bill:/http://localhost:5000${bill.bill_url}`
    );

    res.json({ success: true, message: "Bill sent on WhatsApp" });

  } catch (err) {
    console.error("🔥 FULL ERROR:", err);
    res.status(500).json({ message: err.message });
  }
});


module.exports = router;
