// // // // const express = require("express");
// // // // const router = express.Router();
// // // // const db = require("../config/db");

// // // // /*
// // // //  VENDORS TABLE STRUCTURE:
// // // //  id, shop_name, owner_name, email, phone, location, status, created_at
// // // // */

// // // // router.get("/", (req, res) => {
// // // //   const query = `
// // // //     SELECT
// // // //       id,
// // // //       shop_name,
// // // //       owner_name,
// // // //       email,
// // // //       phone,
// // // //       location,
// // // //       status,
// // // //       created_at
// // // //     FROM vendors
// // // //     ORDER BY created_at DESC
// // // //   `;

// // // //   db.query(query, (err, results) => {
// // // //     if (err) {
// // // //       console.error("❌ Vendors fetch error:", err);
// // // //       return res.status(500).json({ message: "Failed to fetch vendors" });
// // // //     }
// // // //     res.json(results);
// // // //   });
// // // // });

// // // // module.exports = router;


// // // const express = require("express");
// // // const router = express.Router();
// // // const db = require("../config/db");

// // // // GET vendors
// // // router.get("/", async (req, res) => {
// // //   try {
// // //     const [rows] = await db.query(
// // //       `SELECT id, shop_name, owner_name, email, phone, status
// // //        FROM vendors
// // //        ORDER BY id DESC`
// // //     );

// // //     res.json(rows);
// // //   } catch (error) {
// // //     console.error("Vendor fetch error:", error);
// // //     res.status(500).json({ message: "Vendor fetch failed" });
// // //   }
// // // });

// // // // APPROVE / REJECT
// // // router.put("/:id/status", async (req, res) => {
// // //   try {
// // //     const { status } = req.body;
// // //     const { id } = req.params;

// // //     if (!["approved", "rejected"].includes(status)) {
// // //       return res.status(400).json({ message: "Invalid status" });
// // //     }

// // //     await db.query(
// // //       "UPDATE vendors SET status = ? WHERE id = ?",
// // //       [status, id]
// // //     );

// // //     res.json({ success: true });
// // //   } catch (error) {
// // //     console.error("Vendor status error:", error);
// // //     res.status(500).json({ message: "Status update failed" });
// // //   }
// // // });

// // // module.exports = router;


// // // const express = require("express");
// // // const router = express.Router();
// // // const db = require("../config/db");

// // // /* =========================
// // //    GET ALL VENDORS
// // //    /api/admin/vendors
// // // ========================= */
// // // router.get("/", async (req, res) => {
// // //   try {
// // //     const [vendors] = await db.query(
// // //       `SELECT 
// // //         id,
// // //         shop_name,
// // //         owner_name,
// // //         email,
// // //         phone,
// // //         status,
// // //         created_at
// // //        FROM vendors
// // //        ORDER BY id DESC`
// // //     );

// // //     res.json(vendors);
// // //   } catch (error) {
// // //     console.error("❌ Vendor fetch error:", error);
// // //     res.status(500).json({
// // //       message: "Failed to fetch vendors",
// // //       error: error.message,
// // //     });
// // //   }
// // // });

// // // /* =========================
// // //    APPROVE / REJECT VENDOR
// // //    /api/admin/vendors/:id/status
// // // ========================= */
// // // router.put("/:id/status", async (req, res) => {
// // //   try {
// // //     const { status } = req.body;
// // //     const { id } = req.params;

// // //     if (!["approved", "rejected"].includes(status)) {
// // //       return res.status(400).json({ message: "Invalid status" });
// // //     }

// // //     await db.query(
// // //       "UPDATE vendors SET status = ? WHERE id = ?",
// // //       [status, id]
// // //     );

// // //     res.json({ success: true, status });
// // //   } catch (error) {
// // //     console.error("❌ Vendor status error:", error);
// // //     res.status(500).json({
// // //       message: "Failed to update vendor status",
// // //       error: error.message,
// // //     });
// // //   }
// // // });

// // // module.exports = router;
// // const express = require("express");
// // const router = express.Router();
// // const db = require("../config/db");

// // /* =========================
// //    GET ALL VENDORS
// // ========================= */
// // router.get("/", (req, res) => {
// //   const sql = `
// //     SELECT id, shop_name, owner_name, email, phone, status, reject_reason
// //     FROM vendors
// //     ORDER BY id DESC
// //   `;

// //   db.query(sql, (err, results) => {
// //     if (err) {
// //       console.error("Vendor fetch error:", err);
// //       return res.status(500).json({ message: "Vendor fetch failed" });
// //     }
// //     res.json(results);
// //   });
// // });

// // /* =========================
// //    UPDATE STATUS (APPROVE / REJECT)
// // ========================= */
// // router.put("/:id/status", (req, res) => {
// //   const { id } = req.params;
// //   const { status, reason } = req.body;

// //   if (!["approved", "rejected"].includes(status)) {
// //     return res.status(400).json({ message: "Invalid status" });
// //   }

// //   let sql;
// //   let params;

// //   if (status === "rejected") {
// //     sql = "UPDATE vendors SET status=?, reject_reason=? WHERE id=?";
// //     params = [status, reason || "Not specified", id];
// //   } else {
// //     // re-approve case → clear reject reason
// //     sql = "UPDATE vendors SET status=?, reject_reason=NULL WHERE id=?";
// //     params = [status, id];
// //   }

// //   db.query(sql, params, (err) => {
// //     if (err) {
// //       console.error("Vendor update error:", err);
// //       return res.status(500).json({ message: "Update failed" });
// //     }
// //     res.json({ success: true });
// //   });
// // });

// // module.exports = router;




// const express = require("express");
// const router = express.Router();
// const db = require("../config/db");

// /* =========================
//    GET ALL VENDORS (FULL DATA)
// ========================= */
// router.get("/", (req, res) => {
//   const { q = "" } = req.query;

//   const sql = `
//     SELECT
//       v.id,
//       v.shop_name,
//       v.owner_name,
//       v.phone,
//       v.location,
//       v.status,
//       v.reject_reason,
//       v.rating,
//       v.complaints_count,

//       COUNT(DISTINCT vs.id) AS subscriptions_count

//     FROM vendors v
//     LEFT JOIN vendor_subscriptions vs
//       ON vs.vendor_id = v.id AND vs.status='active'

//     WHERE
//       v.shop_name LIKE ? OR
//       v.owner_name LIKE ? OR
//       v.location LIKE ?

//     GROUP BY v.id
//     ORDER BY v.id DESC
//   `;

//   const like = `%${q}%`;

//   db.query(sql, [like, like, like], (err, rows) => {
//     if (err) {
//       console.error("Vendor fetch error:", err);
//       return res.status(500).json({ message: "Vendor fetch failed" });
//     }
//     res.json(rows);
//   });
// });

// /* =========================
//    UPDATE STATUS (APPROVE / REJECT)
// ========================= */
// router.put("/:id/status", (req, res) => {
//   const { status, reason } = req.body;

//   if (!["approved", "rejected"].includes(status)) {
//     return res.status(400).json({ message: "Invalid status" });
//   }

//   const sql =
//     status === "rejected"
//       ? "UPDATE vendors SET status=?, reject_reason=? WHERE id=?"
//       : "UPDATE vendors SET status=?, reject_reason=NULL WHERE id=?";

//   const params =
//     status === "rejected"
//       ? [status, reason || "Not specified", req.params.id]
//       : [status, req.params.id];

//   db.query(sql, params, (err) => {
//     if (err) {
//       console.error("Vendor update error:", err);
//       return res.status(500).json({ message: "Update failed" });
//     }
//     res.json({ success: true });
//   });
// });

// module.exports = router;


const express = require("express");
const router = express.Router();
const db = require("../config/db");

/* =========================
   GET ALL VENDORS (LIST PAGE)
========================= */
router.get("/", (req, res) => {
  const { q = "" } = req.query;

  const sql = `
    SELECT 
      id,
      shop_name,
      owner_name,
      phone,
      location,
      status,
      reject_reason
    FROM vendors
    WHERE 
      shop_name LIKE ? OR
      owner_name LIKE ? OR
      location LIKE ?
    ORDER BY id DESC
  `;

  const like = `%${q}%`;

  db.query(sql, [like, like, like], (err, rows) => {
    if (err) {
      console.error("Vendor fetch error:", err);
      return res.status(500).json(err);
    }
    res.json(rows);
  });
});

/* =========================
   GET SINGLE VENDOR (DETAILS)
========================= */
router.get("/:id", (req, res) => {
  db.query(
    `SELECT * FROM vendors WHERE id=?`,
    [req.params.id],
    (err, rows) => {
      if (err || rows.length === 0)
        return res.status(404).json({ message: "Vendor not found" });

      res.json(rows[0]);
    }
  );
});

/* =========================
   UPDATE STATUS (DETAILS ONLY)
========================= */
router.put("/:id/status", (req, res) => {
  const { status, reason } = req.body;

  const sql =
    status === "rejected"
      ? "UPDATE vendors SET status=?, reject_reason=? WHERE id=?"
      : "UPDATE vendors SET status=?, reject_reason=NULL WHERE id=?";

  const params =
    status === "rejected"
      ? [status, reason || "Not specified", req.params.id]
      : [status, req.params.id];

  db.query(sql, params, (err) => {
    if (err) return res.status(500).json(err);
    res.json({ success: true });
  });
});

module.exports = router;
