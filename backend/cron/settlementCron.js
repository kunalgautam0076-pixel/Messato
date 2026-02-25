const db = require("../config/db");

const runSettlement = async () => {
  try {

    console.log("⏳ Running settlement job...");

    const [result] = await db.query(`
      UPDATE vendor_wallet_transactions vwt
      JOIN orders o 
        ON o.id = vwt.order_id
      SET 
        vwt.status = 'Completed',
        o.settlement_status = 'Settled'
      WHERE 
        LOWER(vwt.status) = 'processing'
        AND vwt.type = 'ONLINE_EARNING'
        AND o.settlement_date IS NOT NULL
        AND o.settlement_date <= NOW()
    `);

    console.log(`✅ Settlement done — Rows affected: ${result.affectedRows}`);

    /* 🔍 DEBUG: show pending rows that were skipped */
  const [pending] = await db.query(`
  SELECT 
    vwt.id,
    vwt.status,
    vwt.type,
    o.settlement_date,
    NOW() AS currentTime
  FROM vendor_wallet_transactions vwt
  JOIN orders o ON o.id = vwt.order_id
  WHERE LOWER(vwt.status) = 'processing'
  AND vwt.type = 'ONLINE_EARNING'
`);

    if (pending.length > 0) {
      console.log("⚠️ Still waiting for settlement:", pending);
    }

  } catch (err) {
    console.error("❌ Settlement cron error:", err);
  }
};

module.exports = runSettlement;