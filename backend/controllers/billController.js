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
doc.pipe(fs.createWriteStream(filePath));

/* ===============================
   HEADER
================================= */
doc
  .fontSize(22)
  .text("MESSATO", { align: "center" })
  .moveDown(0.5);

doc
  .fontSize(12)
  .text("Food Delivery Service", { align: "center" })
  .moveDown(1.5);

/* ===============================
   BILL INFO BOX
================================= */
doc
  .fontSize(12)
  .text(`Invoice No: INV-${orderId}`)
  .text(`Order ID: ${orderId}`)
  .text(`Date: ${new Date().toLocaleString()}`)
  .moveDown();

/* ===============================
   CUSTOMER DETAILS
================================= */
doc
  .fontSize(14)
  .text("Bill To:", { underline: true })
  .moveDown(0.5);

doc
  .fontSize(12)
  .text(`Customer Name: ${order.name}`)
  .text(`Phone: ${order.user_number}`)
  .moveDown(1);

/* ===============================
   TABLE HEADER
================================= */
doc
  .fontSize(13)
  .text("Description", 50, doc.y, { continued: true })
  .text("Amount (₹)", 400)
  .moveDown(0.5);

doc
  .moveTo(40, doc.y)
  .lineTo(550, doc.y)
  .stroke();

/* ===============================
   TABLE ROW
================================= */
doc
  .moveDown(0.5)
  .fontSize(12)
  .text("Food Order Payment", 50, doc.y, { continued: true })
  .text(`${order.total_amount}`, 400)
  .moveDown(1);

/* ===============================
   TOTAL SECTION
================================= */
doc
  .moveTo(40, doc.y)
  .lineTo(550, doc.y)
  .stroke();

doc
  .moveDown(0.5)
  .fontSize(14)
  .text("Total Amount:", 300, doc.y, { continued: true })
  .text(`₹ ${order.total_amount}`, 420)
  .moveDown(2);

/* ===============================
   FOOTER
================================= */
doc
  .fontSize(12)
  .text("Thank you for ordering from Messato ❤️", {
    align: "center",
  });

doc
  .moveDown(0.5)
  .fontSize(10)
  .text("For support contact: support@messato.com", {
    align: "center",
  });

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
