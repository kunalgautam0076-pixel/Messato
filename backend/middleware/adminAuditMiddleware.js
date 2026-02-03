const db = require("../config/db");

/**
 * 🔥 AUTO ADMIN AUDIT LOGGER
 * Logs every admin API action automatically
 */
const adminAuditLogger = (actionName = "access") => {
  return (req, res, next) => {
    // after response sent → log
    res.on("finish", () => {
      // log only successful admin actions
      if (res.statusCode >= 200 && res.statusCode < 400) {
        if (!req.user || req.user.role !== "admin") return;

        const adminId = req.user.id;
        const ip =
          req.headers["x-forwarded-for"] ||
          req.socket.remoteAddress ||
          "unknown";

        const description = `${req.method} ${req.originalUrl}`;

        db.promise().query(
          `INSERT INTO admin_audit_logs
           (admin_id, action, description, ip_address)
           VALUES (?, ?, ?, ?)`,
          [adminId, actionName, description, ip],
          (err) => {
            if (err) {
              console.error("❌ AUDIT LOG FAIL:", err.message);
            }
          }
        );
      }
    });

    next();
  };
};

module.exports = adminAuditLogger;
