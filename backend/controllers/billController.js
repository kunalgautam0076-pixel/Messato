const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");
const db = require("../config/db");
const sendWhatsApp = require("../utils/sendWhatsApp");

/* ==============================
   🔥 AUTO GENERATE (NO REMOVE)
============================== */
exports.generateBillAuto = async (orderId) => {
  try {
    console.log("🔥 Trying to generate bill for:", orderId);

    /* 🔹 CHECK IF BILL ALREADY EXISTS */
    const [existingRows] = await db.query(
      "SELECT id FROM bills WHERE order_id = ?",
      [orderId]
    );

    if (existingRows.length > 0) {
      console.log("⚠ Bill already exists for order:", orderId);
      return;
    }

    /* 🔹 FETCH ORDER + USER */
    const [[order]] = await db.query(
      `
      SELECT 
        o.id,
        o.user_id,
        o.total_amount,
        u.name,
        u.user_number
      FROM orders o
      JOIN users u ON o.user_id = u.id
      WHERE o.id = ?
      `,
      [orderId]
    );

    if (!order) {
      console.log("❌ Order not found for bill:", orderId);
      return;
    }

    /* 🔹 CREATE BILLS FOLDER */
    const billsDir = path.join(__dirname, "../bills");
    if (!fs.existsSync(billsDir)) {
      fs.mkdirSync(billsDir);
    }

    const fileName = `bill_${orderId}.pdf`;
    const filePath = path.join(billsDir, fileName);

    /* 🔹 GENERATE PDF WITH PROPER STREAM WAIT */
  await new Promise((resolve, reject) => {
  const doc = new PDFDocument({ size: "A4", margin: 60 });
  const stream = fs.createWriteStream(filePath);
  doc.pipe(stream);

  /* =========================
     BRAND HEADER (BLUE TEXT ONLY)
  ========================= */

  doc
    .fontSize(24)
    .fillColor("#1d4ed8")   // Professional Blue
    .text("MESSATO");

  doc
    .moveDown(0.3)
    .fontSize(14)
    .fillColor("#000")
    .text("Order Summary");

  doc.moveDown(1.5);

  /* =========================
     ORDER DETAILS
  ========================= */

  const startY = doc.y;

  doc
    .fontSize(10)
    .fillColor("#444")
    .text("Order ID:", 60, startY)
    .text(orderId, 150, startY)

    .text("Order Time:", 60, startY + 18)
    .text(new Date().toLocaleString(), 150, startY + 18)

    .text("Customer Name:", 60, startY + 36)
    .text(order.name, 150, startY + 36)

    .text("Phone:", 60, startY + 54)
    .text(order.user_number, 150, startY + 54);

  doc.moveDown(4);

  /* =========================
     TABLE HEADER
  ========================= */

  const tableTop = doc.y;

  doc
    .rect(60, tableTop, 475, 24)
    .fill("#e5e7eb");  // Soft light grey

  doc
    .fillColor("#000")
    .fontSize(11)
    .text("Item", 70, tableTop + 7)
    .text("Qty", 300, tableTop + 7)
    .text("Unit Price", 360, tableTop + 7)
    .text("Total", 460, tableTop + 7);

  /* =========================
     TABLE ROW
  ========================= */

  const rowTop = tableTop + 35;

  const quantity = 1;
  const unitPrice = Number(order.total_amount);
  const totalPrice = unitPrice;

  doc
    .fontSize(10)
    .fillColor("#000")
    .text("Food Order Payment", 70, rowTop)
    .text(quantity, 310, rowTop)
    .text(`₹${unitPrice.toFixed(2)}`, 370, rowTop)
    .text(`₹${totalPrice.toFixed(2)}`, 460, rowTop);

  /* =========================
     DIVIDER LINE
  ========================= */

  doc
    .moveTo(60, rowTop + 22)
    .lineTo(535, rowTop + 22)
    .strokeColor("#d1d5db")
    .stroke();

  /* =========================
     CHARGES SECTION
  ========================= */

  const summaryTop = rowTop + 40;

  const deliveryCharge = 30;
  const tax = 30;
  const grandTotal = totalPrice + deliveryCharge + tax;

  doc
    .fontSize(10)
    .fillColor("#444")
    .text("Delivery Charge", 370, summaryTop)
    .text(`₹${deliveryCharge.toFixed(2)}`, 460, summaryTop);

  doc
    .text("Taxes", 370, summaryTop + 18)
    .text(`₹${tax.toFixed(2)}`, 460, summaryTop + 18);

  /* =========================
     GRAND TOTAL SECTION
  ========================= */

  const totalBoxTop = summaryTop + 40;

  doc
    .rect(60, totalBoxTop, 475, 28)
    .fill("#f3f4f6");  // soft background

  doc
    .fillColor("#000")
    .fontSize(12)
    .text("Total", 380, totalBoxTop + 8)
    .text(`₹${grandTotal.toFixed(2)}`, 460, totalBoxTop + 8);

  /* =========================
     FOOTER
  ========================= */

  doc
    .moveTo(60, 760)
    .lineTo(535, 760)
    .strokeColor("#e5e7eb")
    .stroke();

  doc
    .fontSize(8)
    .fillColor("#666")
    .text(
      "Communication Address: Messato Pvt Ltd, 2nd Floor, Business Tower, India",
      60,
      770,
      { align: "center" }
    );

  doc.end();

  stream.on("finish", resolve);
  stream.on("error", reject);
});

    const billUrl = `/bills/${fileName}`;

    /* 🔹 INSERT INTO DATABASE */
    await db.query(
      `
      INSERT INTO bills
      (order_id,user_id,phone,total_amount,bill_url)
      VALUES (?,?,?,?,?)
      `,
      [
        orderId,
        order.user_id,
        order.user_number,
        order.total_amount,
        billUrl,
      ]
    );

    console.log("✅ Bill inserted into DB:", orderId);

  } catch (err) {
    console.error("❌ Auto Bill Error:", err);
  }
};


/* ==============================
   📄 MANUAL GENERATE
============================== */
exports.generateBill = async (req, res) => {
  try {
    const { orderId } = req.params;

    await exports.generateBillAuto(orderId);

    res.json({
      success: true,
      message: "Bill generated successfully",
    });
  } catch (err) {
    console.error("❌ Generate bill error:", err);
    res.status(500).json({ message: "Bill generation failed" });
  }
};

/* ==============================
   📲 SEND WHATSAPP
============================== */
exports.sendBillOnWhatsApp = async (req, res) => {
  try {
    const { orderId } = req.params;

    const [[bill]] = await db.query(
      "SELECT * FROM bills WHERE order_id = ?",
      [orderId]
    );

    if (!bill) {
      return res.status(404).json({ message: "Bill not found" });
    }

    await sendWhatsApp(
      bill.phone,
      `🧾 *Your Messato Bill*\n\nOrder ID: ${orderId}\nAmount: ₹${bill.total_amount}\n\n📄 Download:\nhttp://localhost:5000${bill.bill_url}`
    );

    res.json({
      success: true,
      message: "Bill sent on WhatsApp successfully",
    });
  } catch (err) {
    console.error("❌ WhatsApp bill send error:", err);
    res.status(500).json({ message: "Failed to send bill on WhatsApp" });
  }
};
