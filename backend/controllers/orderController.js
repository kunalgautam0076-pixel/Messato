const db = require("../config/db");
const earningService = require("../utils/earningService");
const walletModel = require("../models/walletModel");
const withdrawalModel = require("../models/withdrawalModel");

/* =====================================================
   📌 UPDATE ORDER STATUS
===================================================== */
exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderId, status } = req.body;

    await db.query(
      "UPDATE orders SET status=? WHERE id=?",
      [status, orderId]
    );

    if (status === "Delivered") {
      await earningService.handleDeliveredOrder(orderId);
    }

    res.json({ message: "Order updated successfully" });

  } catch (err) {
    console.error("UPDATE ORDER STATUS ERROR:", err);
    res.status(500).json({ message: "Failed to update order" });
  }
};

/* =====================================================
   📌 GET WALLET
===================================================== */
// exports.getWallet = async (req, res) => {
//   try {
//     const vendorId = req.auth.id;

//     const [transactions] = await db.query(
//       `SELECT * FROM vendor_wallet_transactions
//        WHERE vendor_id=?
//        ORDER BY created_at DESC`,
//       [vendorId]
//     );

//     const [[wallet]] = await db.query(
//       `SELECT
//         COALESCE(SUM(CASE WHEN status='Completed' THEN amount END),0) availableBalance,
//         COALESCE(SUM(CASE WHEN status='Processing' THEN amount END),0) processingAmount
//        FROM vendor_wallet_transactions
//        WHERE vendor_id=?`,
//       [vendorId]
//     );

//     res.json({
//       summary: wallet,
//       transactions
//     });

//   } catch (err) {
//     console.error("GET WALLET ERROR:", err);
//     res.status(500).json({ message: "Wallet error" });
//   }
// };

/* =====================================================
   📌 REQUEST WITHDRAWAL
===================================================== */
exports.requestWithdrawal = async (req, res) => {
  try {
    const vendorId = req.auth.id;
    const amount = Number(req.body.amount);

    /* VALIDATION */
    if (!amount || amount < 100) {
      return res.status(400).json({
        message: "Minimum withdrawal is ₹100"
      });
    }

    /* CHECK DAILY LIMIT */
    const todayTotal = await withdrawalModel.getTodayTotal(vendorId);

    if (todayTotal + amount > 100) {
      return res.status(400).json({
        message: "Daily withdrawal limit ₹100 reached"
      });
    }

    /* CHECK WALLET BALANCE */
    const summary = await walletModel.getWalletSummary(vendorId);

    if (amount > summary.availableBalance) {
      return res.status(400).json({
        message: "Insufficient balance"
      });
    }

    /* CREATE WITHDRAW REQUEST */
    await withdrawalModel.createRequest(vendorId, amount);

    /* WALLET DEBIT ENTRY */
    await walletModel.insertTransaction({
      vendor_id: vendorId,
      type: "WITHDRAWAL",
      amount: -amount,
      status: "Completed",
    });

    res.json({ message: "Withdrawal requested successfully" });

  } catch (err) {
    console.error("WITHDRAW ERROR:", err);
    res.status(500).json({ message: "Withdrawal failed" });
  }
};

/* =====================================================
   📌 DAILY / WEEKLY / MONTHLY + GRAPH
===================================================== */
// exports.getVendorEarningStats = async (req, res) => {
//   try {
//     const vendorId = req.auth.id;

//     const [[today]] = await db.query(`
//       SELECT COALESCE(SUM(vendor_earning),0) amount
//       FROM orders
//       WHERE vendor_id=? AND status='Delivered'
//       AND DATE(created_at)=CURDATE()
//     `,[vendorId]);

//     const [[weekly]] = await db.query(`
//       SELECT COALESCE(SUM(vendor_earning),0) amount
//       FROM orders
//       WHERE vendor_id=? AND status='Delivered'
//       AND YEARWEEK(created_at,1)=YEARWEEK(CURDATE(),1)
//     `,[vendorId]);

//     const [[monthly]] = await db.query(`
//       SELECT COALESCE(SUM(vendor_earning),0) amount
//       FROM orders
//       WHERE vendor_id=? AND status='Delivered'
//       AND MONTH(created_at)=MONTH(CURDATE())
//       AND YEAR(created_at)=YEAR(CURDATE())
//     `,[vendorId]);

//     const [graph] = await db.query(`
//       SELECT DATE(created_at) date,
//       SUM(vendor_earning) amount
//       FROM orders
//       WHERE vendor_id=? AND status='Delivered'
//       GROUP BY DATE(created_at)
//       ORDER BY date ASC
//       LIMIT 7
//     `,[vendorId]);

//     res.json({
//       today: today.amount,
//       weekly: weekly.amount,
//       monthly: monthly.amount,
//       graph
//     });

//   } catch (err) {
//     console.error("STATS ERROR:", err);
//     res.status(500).json({ message: "Stats error" });
//   }
// };

/* =====================================================
   📌 TOTAL LIFETIME EARNING
===================================================== */
// exports.getTotalVendorEarning = async (req, res) => {
//   try {
//     const vendorId = req.auth.id;

//     const [[row]] = await db.query(`
//       SELECT COALESCE(SUM(vendor_earning),0) total
//       FROM orders
//       WHERE vendor_id=? AND status='Delivered'
//     `,[vendorId]);

//     res.json({ total: row.total });

//   } catch (err) {
//     console.error("TOTAL EARNING ERROR:", err);
//     res.status(500).json({ message: "Total earning error" });
//   }
// };

/* =====================================================
   📌 COMPLETE EARNING PANEL (ALL IN ONE API)
   🔥 USE THIS FOR YOUR FINAL UI
===================================================== */
// exports.getVendorEarningPanel = async (req, res) => {
//   try {
//     const vendorId = req.auth.id;

//     /* ================= TOTAL EARNED ================= */
//     const [[total]] = await db.query(`
//       SELECT COALESCE(SUM(vendor_earning),0) AS total
//       FROM orders
//       WHERE vendor_id=? AND status='Delivered'
//     `, [vendorId]);

//     /* ================= WALLET SUMMARY ================= */
//     const [[wallet]] = await db.query(`
//       SELECT
//       /* AVAILABLE = COMPLETED CREDITS - COMPLETED DEBITS */
//       COALESCE(SUM(
//         CASE 
//           WHEN LOWER(status)='completed' THEN amount
//           ELSE 0
//         END
//       ),0) AS availableBalance,

//       /* PROCESSING = ONLY PROCESSING CREDITS */
//       COALESCE(SUM(
//         CASE 
//           WHEN LOWER(status)='processing' AND amount > 0 THEN amount
//           ELSE 0
//         END
//       ),0) AS processingBalance

//       FROM vendor_wallet_transactions
//       WHERE vendor_id=?
//     `, [vendorId]);

//     /* ================= WITHDRAWN ================= */
//     const [[withdrawn]] = await db.query(`
//       SELECT COALESCE(SUM(ABS(amount)),0) AS total
//       FROM vendor_wallet_transactions
//       WHERE vendor_id=?
//       AND type='WITHDRAWAL'
//       AND LOWER(status)='completed'
//     `, [vendorId]);

//     /* ================= COD COMMISSION ================= */
//     const [[cod]] = await db.query(`
//       SELECT COALESCE(SUM(ABS(amount)),0) AS total
//       FROM vendor_wallet_transactions
//       WHERE vendor_id=?
//       AND type='COD_COMMISSION'
//     `, [vendorId]);

//     res.json({
//       totalEarned: Number(total.total),
//       availableBalance: Number(wallet.availableBalance),
//       processingBalance: Number(wallet.processingBalance),
//       withdrawn: Number(withdrawn.total),
//       codCommission: Number(cod.total),
//     });

//   } catch (err) {
//     console.error("PANEL ERROR:", err);
//     res.status(500).json({ message: "Panel error" });
//   }
// };
exports.getVendorEarningPanel = async (req, res) => {
  try {
    const vendorId = req.auth.id;

    /* ================= WALLET ================= */
    const [[wallet]] = await db.query(`
      SELECT
      COALESCE(SUM(CASE WHEN status='Completed' THEN amount END),0) availableBalance,
      COALESCE(SUM(CASE WHEN status='Processing' AND amount > 0 THEN amount END),0) processingBalance
      FROM vendor_wallet_transactions
      WHERE vendor_id=?
    `, [vendorId]);

    /* ================= TOTAL EARNING ================= */
    const [[total]] = await db.query(`
      SELECT COALESCE(SUM(vendor_earning),0) total
      FROM orders
      WHERE vendor_id=? AND status='Delivered'
    `, [vendorId]);

    /* ================= TODAY / WEEK / MONTH ================= */
    const [[today]] = await db.query(`
      SELECT COALESCE(SUM(vendor_earning),0) amount
      FROM orders
      WHERE vendor_id=? AND status='Delivered'
      AND DATE(created_at)=CURDATE()
    `,[vendorId]);

    const [[weekly]] = await db.query(`
      SELECT COALESCE(SUM(vendor_earning),0) amount
      FROM orders
      WHERE vendor_id=? AND status='Delivered'
      AND YEARWEEK(created_at,1)=YEARWEEK(CURDATE(),1)
    `,[vendorId]);

    const [[monthly]] = await db.query(`
      SELECT COALESCE(SUM(vendor_earning),0) amount
      FROM orders
      WHERE vendor_id=? AND status='Delivered'
      AND MONTH(created_at)=MONTH(CURDATE())
      AND YEAR(created_at)=YEAR(CURDATE())
    `,[vendorId]);

    /* ================= GRAPH ================= */
    const [graph] = await db.query(`
      SELECT DATE(created_at) date,
      SUM(vendor_earning) amount
      FROM orders
      WHERE vendor_id=? AND status='Delivered'
      GROUP BY DATE(created_at)
      ORDER BY date DESC
      LIMIT 7
    `,[vendorId]);

    /* ================= WITHDRAWN ================= */
    const [[withdrawn]] = await db.query(`
      SELECT COALESCE(SUM(ABS(amount)),0) total
      FROM vendor_wallet_transactions
      WHERE vendor_id=? AND type='WITHDRAWAL'
    `,[vendorId]);

    /* ================= COD ================= */
    const [[cod]] = await db.query(`
      SELECT COALESCE(SUM(ABS(amount)),0) total
      FROM vendor_wallet_transactions
      WHERE vendor_id=? AND type='COD_COMMISSION'
    `,[vendorId]);

    /* ================= TRANSACTIONS ================= */
    const [transactions] = await db.query(`
      SELECT * FROM vendor_wallet_transactions
      WHERE vendor_id=?
      ORDER BY created_at DESC
      LIMIT 10
    `,[vendorId]);

    res.json({
      totalEarned: total.total,
      availableBalance: wallet.availableBalance,
      processingBalance: wallet.processingBalance,
      withdrawn: withdrawn.total,
      codCommission: cod.total,
      today: today.amount,
      weekly: weekly.amount,
      monthly: monthly.amount,
      graph: graph.reverse(),
      transactions
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Panel error" });
  }
};