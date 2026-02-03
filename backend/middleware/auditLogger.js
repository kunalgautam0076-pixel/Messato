const db = require("../config/db");

module.exports = (options) => {
  return async (req, res, next) => {
    res.on("finish", async () => {
      try {
        // ❌ failed requests skip
        if (res.statusCode >= 400) return;

        const adminId = req.user?.id;
        if (!adminId) return;

        const entity = options.entity || null;
        const action = options.action || null;
        const description = options.description || null;

        // 🔥 SAFE ENTITY ID
        let entityId = null;
        if (typeof options.getEntityId === "function") {
          entityId = options.getEntityId(req);
          if (entityId === undefined || entityId === null) {
            entityId = null; // 🔥 VERY IMPORTANT
          }
        }

        await db.promise().query(
          `
          INSERT INTO admin_audit_logs
          (admin_id, entity, entity_id, action, description, ip_address)
          VALUES (?, ?, ?, ?, ?, ?)
          `,
          [
            adminId,
            entity,
            entityId,
            action,
            description,
            req.ip
          ]
        );
      } catch (err) {
        console.error("❌ AUDIT LOG ERROR:", err.message);
      }
    });

    next();
  };
};
