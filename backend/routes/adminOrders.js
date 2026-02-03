const express = require("express");
const router = express.Router();
const db = require("../config/db");

/* ===============================
   📦 GET ORDERS (ADMIN DASHBOARD)
   ✅ ONLY:
   - PAYMENT SUCCESS
   - VENDOR ACCEPTED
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
    WHERE 
      o.payment_status = 'Paid'
      AND o.status IN ('Preparing', 'Accepted', 'Delivered')
  `;

  const values = [];

  // 🔹 optional status filter (admin dropdown)
  if (status) {
    baseQuery += " AND o.status = ?";
    values.push(status);
  }

  // 🔹 date filter
  if (from && to) {
    baseQuery += " AND DATE(o.created_at) BETWEEN ? AND ?";
    values.push(from, to);
  }

  // 🔍 search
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
  db.promise().query(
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
      db.promise().query(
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
   ✅ VENDOR ACCEPT ORDER
=============================== */
router.put("/:id/accept", (req, res) => {
  db.promise().query(
    `UPDATE orders SET status='Accepted' WHERE id=? AND payment_status='Paid'`,
    [req.params.id],
    (err) => {
      if (err)
        return res.status(500).json({ message: "Accept failed" });
      res.json({ message: "Order accepted by vendor" });
    }
  );
});

/* ===============================
   🚚 DELIVER ORDER
=============================== */
router.put("/:id/deliver", (req, res) => {
  db.promise().query(
    `UPDATE orders SET status='Delivered' WHERE id=?`,
    [req.params.id],
    (err) => {
      if (err)
        return res.status(500).json({ message: "Deliver failed" });
      res.json({ message: "Order delivered" });
    }
  );
});

/* ===============================
   ❌ CANCEL ORDER
=============================== */
router.put("/:id/cancel", (req, res) => {
  const { reason } = req.body;

  if (!reason || reason.trim().length < 3) {
    return res.status(400).json({
      message: "Cancel reason required",
    });
  }

  db.promise().query(
    `UPDATE orders SET status='Cancelled', cancel_reason=? WHERE id=?`,
    [reason.trim(), req.params.id],
    (err) => {
      if (err)
        return res.status(500).json({ message: "Cancel failed" });
      res.json({ message: "Order cancelled" });
    }
  );
});

module.exports = router;
