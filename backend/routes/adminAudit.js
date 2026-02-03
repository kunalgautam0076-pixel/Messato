// const express = require("express");
// const router = express.Router();
// const db = require("../config/db");
// const { verifyUser } = require("../middleware/authMiddleware");

// /* =================================================
//    GET AUDIT LOGS (ADMIN / USERS / VENDORS)
//    GET /api/admin/audit?entity=admin&action=login
//    GET /api/admin/audit?entity=user
//    GET /api/admin/audit?entity=vendor
// ================================================= */





// // router.get("/", verifyUser("admin"), (req, res) => {
// //   const { entity } = req.query;

// //   let sql = `
// //     SELECT 
// //       a.id,
// //       a.entity,
// //       a.entity_id,
// //       a.action,
// //       a.description,
// //       a.ip_address,
// //       a.created_at,
// //       ad.email
// //     FROM admin_audit_logs a
// //     LEFT JOIN admins ad ON ad.id = a.admin_id
// //   `;

// //   const params = [];

// //   if (entity && entity !== "all") {
// //     sql += " WHERE a.entity = ?";
// //     params.push(entity);
// //   }

// //   sql += " ORDER BY a.created_at DESC LIMIT 100";

// //   db.promise().query(sql, params, (err, rows) => {
// //     if (err) {
// //       console.error("AUDIT ERROR:", err.sqlMessage);
// //       return res.status(500).json({ message: "DB error" });
// //     }
// //     res.json(rows);
// //   });
// // });




// router.get("/", verifyUser("admin"), (req, res) => {
//   const { entity = "admin" } = req.query;

//   db.promise().query(
//     `
//     SELECT 
//       a.id,
//       a.action,
//       a.description,
//       a.ip_address,
//       a.created_at,
//       ad.email
//     FROM admin_audit_logs a
//     LEFT JOIN admins ad ON ad.id = a.admin_id
//     WHERE a.entity = ?
//     ORDER BY a.created_at DESC
//     LIMIT 200
//     `,
//     [entity],
//     (err, rows) => {
//       if (err) return res.status(500).json({ message: "DB error" });
//       res.json(rows);
//     }
//   );
// });



// /* =====================
//    LOGOUT ENTRY
// ===================== */
// router.post("/logout", verifyUser("admin"), (req, res) => {
//   db.promise().query(
//     `INSERT INTO admin_audit_logs
//      (admin_id, entity, action, description, ip_address)
//      VALUES (?, 'admin', 'logout', 'Admin logged out', ?)`,
//     [req.user.id, req.ip]
//   );

//   res.json({ message: "Logout logged" });
// });

// module.exports = router;






const express = require("express");
const router = express.Router();
const db = require("../config/db");
const { verifyUser } = require("../middleware/authMiddleware");

/*
GET:
 /api/admin/audit?entity=admin
 /api/admin/audit?entity=user
 /api/admin/audit?entity=vendor
*/

router.get("/", verifyUser("admin"), (req, res) => {
  const { entity } = req.query;

  db.promise().query(
    `
    SELECT 
      a.id,
      a.entity,
      a.action,
      a.description,
      a.ip_address,
      a.created_at,
      ad.email
    FROM admin_audit_logs a
    LEFT JOIN admins ad ON ad.id = a.admin_id
    WHERE a.entity = ?
    ORDER BY a.created_at DESC
    LIMIT 200
    `,
    [entity],
    (err, rows) => {
      if (err) {
        console.error("AUDIT ERROR:", err);
        return res.status(500).json([]);
      }
      res.json(rows);
    }
  );
});

module.exports = router;
