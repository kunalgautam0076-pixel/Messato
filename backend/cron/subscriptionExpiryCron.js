const cron = require("node-cron");
const db = require("../config/db");

// 🕛 DAILY CRON – runs every day at 12:05 AM
cron.schedule("5 0 * * *", () => {
  console.log("🕛 Running subscription expiry cron...");

  // 🔴 EXPIRE USER SUBSCRIPTIONS
  db.promise().query(
    `
    UPDATE user_subscriptions
    SET status = 'expired'
    WHERE status = 'active'
      AND end_date IS NOT NULL
      AND end_date < CURDATE()
    `,
    (err, result) => {
      if (err) {
        console.error("❌ USER SUB EXPIRY ERROR:", err);
      } else {
        console.log(`✅ User subscriptions expired: ${result.affectedRows}`);
      }
    }
  );

  // 🔴 EXPIRE VENDOR SUBSCRIPTIONS
  db.promise().query(
    `
    UPDATE vendor_subscriptions
    SET status = 'expired'
    WHERE status = 'active'
      AND end_date IS NOT NULL
      AND end_date < CURDATE()
    `,
    (err, result) => {
      if (err) {
        console.error("❌ VENDOR SUB EXPIRY ERROR:", err);
      } else {
        console.log(`✅ Vendor subscriptions expired: ${result.affectedRows}`);
      }
    }
  );
});

module.exports = cron;
