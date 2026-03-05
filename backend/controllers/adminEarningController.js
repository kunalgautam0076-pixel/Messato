const db = require("../config/db");

exports.getAdminEarnings = async (req, res) => {
    /* ================= FILTER ================= */

const filter = req.query.filter || "all";

let dateCondition = "";

if (filter === "today") {
  dateCondition = "AND DATE(o.created_at) = CURDATE()";
}

if (filter === "month") {
  dateCondition =
    "AND MONTH(o.created_at) = MONTH(CURDATE()) AND YEAR(o.created_at) = YEAR(CURDATE())";
}

  try {

    /* ===============================
       PLATFORM SUMMARY
    =============================== */

    const [orders] = await db.query(`
      SELECT 
        total_amount,
        gst_amount,
        vendor_earning,
        admin_commission
      FROM orders o
WHERE o.payment_status='Paid'
${dateCondition.replaceAll("o.", "")}
    `);

    let totalRevenue = 0;
    let totalGST = 0;
    let adminProfit = 0;
    let vendorEarnings = 0;

    orders.forEach(o => {

      totalRevenue += Number(o.total_amount || 0);
      totalGST += Number(o.gst_amount || 0);
      adminProfit += Number(o.admin_commission || 0);
      vendorEarnings += Number(o.vendor_earning || 0);

    });


    /* ===============================
       VENDOR RANKING
    =============================== */

    const [vendorRanking] = await db.query(`
      SELECT 
        v.shop_name,
        SUM(o.total_amount) AS revenue,
        COUNT(o.id) AS orders
      FROM vendors v
      LEFT JOIN orders o 
      ON v.vendor_id=o.vendor_id 
      AND o.payment_status='Paid'
      GROUP BY v.vendor_id
      ORDER BY revenue DESC
      LIMIT 5
    `);


    /* ===============================
       VENDOR REVENUE + PAYMENT
    =============================== */

   const [vendorRevenue] = await db.query(`
SELECT 
  v.vendor_id,
  v.shop_name,
  COUNT(o.id) AS total_orders,
  SUM(o.total_amount) AS revenue,
  SUM(o.vendor_earning) AS vendor_earnings,
  SUM(o.admin_commission) AS admin_commission,
  MAX(o.payment_method) AS payment_method,
  MAX(o.payment_status) AS payment_status

FROM vendors v

LEFT JOIN orders o 
ON v.vendor_id = o.vendor_id
AND o.payment_status='Paid'

GROUP BY v.vendor_id
HAVING total_orders > 0
ORDER BY revenue DESC
`);


    res.json({

      summary:{
        totalOrders: orders.length,
        totalRevenue,
        totalGST,
        adminProfit,
        vendorEarnings
      },

      vendorRanking,
      vendorRevenue

    });

  } catch(error){

    console.error("Admin Earnings Error:", error);

    res.status(500).json({
      message:"Earnings fetch failed",
      error:error.message
    });

  }

};