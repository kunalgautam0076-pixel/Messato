const express = require("express");
const router = express.Router();
const db = require("../config/db");

/* ===============================
   📦 GET ORDERS (SEARCH + FILTER + PAGINATION)
=============================== */
router.get("/", (req, res) => {
  let {
    status,
    from,
    to,
    search,
    page = 1,
    limit = 10,
  } = req.query;

  page = parseInt(page);
  limit = parseInt(limit);
  const offset = (page - 1) * limit;

  let baseQuery = `
    FROM orders o
    LEFT JOIN users u ON o.user_id = u.id
    LEFT JOIN vendors v ON o.vendor_id = v.id
    WHERE 1=1
  `;

  const values = [];

  if (status) {
    baseQuery += " AND o.status = ?";
    values.push(status);
  }

  if (from && to) {
    baseQuery += " AND DATE(o.created_at) BETWEEN ? AND ?";
    values.push(from, to);
  }

  // 🔍 SEARCH (Order ID / User / Vendor)
  if (search) {
    baseQuery += `
      AND (
        o.id LIKE ?
        OR u.name LIKE ?
        OR v.shop_name LIKE ?
      )
    `;
    values.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  /* 🔢 TOTAL COUNT */
  db.query(
    `SELECT COUNT(*) AS total ${baseQuery}`,
    values,
    (err, countResult) => {
      if (err) {
        console.error("❌ Orders count error:", err);
        return res.status(500).json({ message: "Orders count failed" });
      }

      const total = countResult[0]?.total || 0;
      const totalPages = Math.ceil(total / limit);

      /* 📦 DATA */
      db.query(
        `
        SELECT
          o.id,
          o.total_amount,
          o.payment_status,
          o.status,
          o.cancel_reason,
          o.created_at,
          u.name AS user_name,
          v.shop_name AS vendor_name
        ${baseQuery}
        ORDER BY o.id DESC
        LIMIT ? OFFSET ?
        `,
        [...values, limit, offset],
        (err, data) => {
          if (err) {
            console.error("❌ Orders fetch error:", err);
            return res.status(500).json({ message: "Orders fetch failed" });
          }

          res.json({
            data: data || [],
            pagination: {
              total,
              page,
              limit,
              totalPages,
            },
          });
        }
      );
    }
  );
});

/* ===============================
   ✅ ACCEPT ORDER
=============================== */
router.put("/:id/accept", (req, res) => {
  db.query(
    `UPDATE orders SET status='accepted' WHERE id=?`,
    [req.params.id],
    (err) => {
      if (err)
        return res.status(500).json({ message: "Accept failed" });
      res.json({ message: "Order accepted" });
    }
  );
});

/* ===============================
   🚚 DELIVER ORDER
=============================== */
router.put("/:id/deliver", (req, res) => {
  db.query(
    `UPDATE orders SET status='delivered' WHERE id=?`,
    [req.params.id],
    (err) => {
      if (err)
        return res.status(500).json({ message: "Deliver failed" });
      res.json({ message: "Order delivered" });
    }
  );
});


/* ===============================
   ❌ CANCEL ORDER (WITH REASON)
=============================== */
router.put("/:id/cancel", (req, res) => {
  const { reason } = req.body;

  if (!reason || reason.trim().length < 3) {
    return res.status(400).json({
      message: "Cancel reason required (min 3 chars)",
    });
  }

  db.query(
    `UPDATE orders SET status='cancelled', cancel_reason=? WHERE id=?`,
    [reason.trim(), req.params.id],
    (err) => {
      if (err)
        return res.status(500).json({ message: "Cancel failed" });
      res.json({ message: "Order cancelled" });
    }
  );
});

module.exports = router;
