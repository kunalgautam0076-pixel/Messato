const db = require("../config/db");

const auditLog = ({ action, entity, description, getEntityId }) => {
  return (req, res, next) => {
    res.on("finish", () => {
      if (!req.user) return;
      if (res.statusCode < 200 || res.statusCode >= 300) return;

      const entityId = getEntityId ? getEntityId(req) : null;

      db.query(
        `INSERT INTO admin_audit_logs
         (admin_id, entity, entity_id, action, description, ip_address)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          req.user.id,
          entity,
          entityId,
          action,
          description,
          req.ip
        ]
      );
    });

    next();
  };
};

module.exports = auditLog;
