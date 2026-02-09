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
    const [existingRows] = await db.promise().query(
      "SELECT id FROM bills WHERE order_id = ?",
      [orderId]
    );

    if (existingRows.length > 0) {
      console.log("⚠ Bill already exists for order:", orderId);
      return;
    }

    /* 🔹 FETCH ORDER + USER */
    const [[order]] = await db.promise().query(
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
  const doc = new PDFDocument({ margin: 40 });
  const stream = fs.createWriteStream(filePath);

  doc.pipe(stream);

  /* HEADER BAR */
  doc
    .rect(0, 0, doc.page.width, 90)
    .fill("#4f46e5");

  doc
    .fillColor("white")
    .fontSize(26)
    .text("MESSATO", 40, 30);

  doc
    .fontSize(12)
    .text("Order Invoice", 40, 60);

  doc.fillColor("black");

  /* ORDER INFO BOX */
  doc
    .roundedRect(40, 110, doc.page.width - 80, 100, 10)
    .stroke("#e5e7eb");

  doc.fontSize(12).text(`Order ID: ${orderId}`, 60, 130);
  doc.text(`Customer: ${order.name}`, 60, 150);
  doc.text(`Phone: ${order.user_number}`, 60, 170);
  doc.text(`Date: ${new Date().toLocaleString()}`, 60, 190);

  /* AMOUNT SECTION */
  doc
    .rect(40, 240, doc.page.width - 80, 60)
    .fill("#f3f4f6");

  doc
    .fillColor("#111827")
    .fontSize(16)
    .text(
      `Total Amount: ₹${Number(order.total_amount).toLocaleString()}`,
      60,
      260
    );

  /* FOOTER */
  doc
    .fillColor("#6b7280")
    .fontSize(10)
    .text(
      "Thank you for ordering from Messato ❤️",
      40,
      doc.page.height - 50,
      { align: "center" }
    );

  doc.end();

  stream.on("finish", resolve);
  stream.on("error", reject);
});


    const billUrl = `/bills/${fileName}`;

    /* 🔹 INSERT INTO DATABASE */
    await db.promise().query(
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

    const [[bill]] = await db.promise().query(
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
