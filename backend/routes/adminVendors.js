const express = require("express");
const router = express.Router();
const db = require("../config/db");
const { verifyUser } = require("../middleware/authMiddleware");
const auditLog = require("../middleware/auditLogger");

/* =========================
   GET ALL VENDORS (SEARCH)
   GET /api/admin/vendors?q=
========================= */
router.get("/", verifyUser("admin"), (req, res) => {
  const q = req.query.q || "";
  const like = `%${q}%`;

  const sql = `
    SELECT 
      vendor_id AS id,
      shop_name,
      owner_name,
      phone,
      location,
      status,
      reject_reason
    FROM vendors
    WHERE 
      shop_name LIKE ?
      OR owner_name LIKE ?
      OR location LIKE ?
    ORDER BY vendor_id DESC
  `;

  db.query(sql, [like, like, like], (err, rows) => {
    if (err) {
      console.error("❌ Vendor fetch error:", err.sqlMessage);
      return res.status(500).json({ message: "Vendor fetch failed" });
    }
    res.json(rows);
  });
});

/* =========================
   VENDOR DROPDOWN
   GET /api/admin/vendors/list/simple
========================= */
router.get("/list/simple", verifyUser("admin"), (req, res) => {
  db.query(
    `SELECT vendor_id AS id, shop_name
     FROM vendors
     WHERE status='approved'
     ORDER BY shop_name`,
    (err, rows) => {
      if (err) {
        console.error("❌ Vendor dropdown error:", err.sqlMessage);
        return res.status(500).json([]);
      }
      res.json(rows);
    }
  );
});

/* =========================
   GET SINGLE VENDOR
   GET /api/admin/vendors/:id
========================= */
router.get("/:id", verifyUser("admin"), (req, res) => {
  db.query(
    "SELECT * FROM vendors WHERE vendor_id=?",
    [req.params.id],
    (err, rows) => {
      if (err) {
        console.error("❌ Vendor detail error:", err.sqlMessage);
        return res.status(500).json({ message: "DB error" });
      }

      if (!rows.length) {
        return res.status(404).json({ message: "Vendor not found" });
      }

      res.json(rows[0]);
    }
  );
});

/* =========================
   UPDATE VENDOR STATUS
   PUT /api/admin/vendors/:id/status
========================= */
/* UPDATE VENDOR STATUS */
// router.put(
//   "/:id/status",
//   verifyUser("admin"),
//   auditLog({
//     action: "update",
//     entity: "vendors",
//     getEntityId: (req) => req.params.id,
//     description: "Vendor status updated"
//   }),
//   (req, res) => {
//     const { status, reason } = req.body;

//     const sql =
//       status === "rejected"
//         ? "UPDATE vendors SET status=?, reject_reason=? WHERE vendor_id=?"
//         : "UPDATE vendors SET status=?, reject_reason=NULL WHERE vendor_id=?";

//     const params =
//       status === "rejected"
//         ? [status, reason || "Not specified", req.params.id]
//         : [status, req.params.id];

//     db.query(sql, params, () => {
//       res.json({ success: true });
//     });
//   }
// );




// kal ka

router.put(
  "/:id/status",
  verifyUser("admin"),
  auditLog({
    entity: "vendor",
    action: "update",
    description: "Vendor status updated",
    getEntityId: (req) => req.params.id
  }),
  (req, res) => {
    res.json({ success: true });
  }
);



// router.put(
//   "/:id/status",
//   verifyUser("admin"),
//   auditLog({
//     entity: "vendor",
//     action: "update",
//     description: "Vendor status updated",
//     getEntityId: (req) => req.params.id
//   }),
//   (req, res) => {
//     db.query(
//       "UPDATE vendors SET status=? WHERE vendor_id=?",
//       [req.body.status, req.params.id],
//       () => res.json({ success: true })
//     );
//   }
// );


/* =========================
   APPROVE VENDOR (OPTIONAL)
   POST /api/admin/vendors/:id/approve
========================= */
router.post(
  "/:id/approve",
  verifyUser("admin"),
  auditLog("approve", "vendor", "Vendor approved"),
  (req, res) => {
    db.query(
      "UPDATE vendors SET status='approved', reject_reason=NULL WHERE vendor_id=?",
      [req.params.id],
      (err) => {
        if (err) {
          console.error("❌ Vendor approve error:", err.sqlMessage);
          return res.status(500).json({ message: "Approve failed" });
        }

        res.json({ message: "Vendor approved" });
      }
    );
  }
);

module.exports = router;
