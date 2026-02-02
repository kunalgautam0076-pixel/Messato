const db = require("../config/db");

/* =================================================
   GET ALL SUBSCRIPTION PLANS
================================================= */
exports.getPlans = (req, res) => {
  db.query(
    `SELECT 
        id,
        type,
        name,
        price,
        duration_days,
        features,
        status
     FROM subscription_plans
     ORDER BY id DESC`,
    (err, results) => {
      if (err) {
        console.error("GET PLANS ERROR:", err);
        return res.status(500).json({
          message: "Failed to fetch plans"
        });
      }

      const formatted = results.map(plan => {
        let parsedFeatures = {};

        // ✅ SAFE PARSE
        if (typeof plan.features === "string") {
          try {
            parsedFeatures = JSON.parse(plan.features);
          } catch (e) {
            parsedFeatures = {};
          }
        } else if (typeof plan.features === "object" && plan.features !== null) {
          parsedFeatures = plan.features;
        }

        return {
          ...plan,
          features: parsedFeatures
        };
      });

      res.json(formatted);
    }
  );
};


/* =================================================
   CREATE SUBSCRIPTION PLAN
================================================= */
exports.createPlan = (req, res) => {
  const { type, name, price, duration_days, features } = req.body;

  if (!type || !name || !price || !duration_days) {
    return res.status(400).json({ message: "All fields required" });
  }

  db.query(
    `INSERT INTO subscription_plans
     (type, name, price, duration_days, features)
     VALUES (?, ?, ?, ?, ?)`,
    [
      type,
      name,
      Number(price),
      Number(duration_days),
      JSON.stringify(features || {})
    ],
    (err, result) => {
      if (err) {
        console.error("CREATE PLAN ERROR:", err);
        return res.status(500).json({ message: "Plan creation failed" });
      }

      res.json({
        message: "Plan created successfully",
        planId: result.insertId
      });
    }
  );
};

/* =================================================
   ASSIGN USER PLAN
================================================= */
exports.assignUserPlan = (req, res) => {
  const { user_id, plan_id, start_date, end_date } = req.body;

  if (!user_id || !plan_id) {
    return res.status(400).json({ message: "User & plan required" });
  }

  // 🔴 remove old active plan
  db.query(
    `UPDATE user_subscriptions SET status='expired'
     WHERE user_id=? AND status='active'`,
    [user_id],
    () => {
      db.query(
        `INSERT INTO user_subscriptions
         (user_id, plan_id, start_date, end_date, status)
         VALUES (?, ?, ?, ?, 'active')`,
        [
          user_id,
          plan_id,
          start_date || null,
          end_date || null
        ],
        (err) => {
          if (err) {
            console.error("ASSIGN USER PLAN ERROR:", err);
            return res.status(500).json({
              message: "Assign user plan failed"
            });
          }

          res.json({
            message: "User subscription assigned successfully"
          });
        }
      );
    }
  );
};

/* =================================================
   ASSIGN VENDOR PLAN
================================================= */
exports.assignVendorPlan = (req, res) => {
  const { vendor_id, plan_id, start_date, end_date } = req.body;

  console.log("ASSIGN VENDOR PAYLOAD:", req.body);

  if (!vendor_id || !plan_id) {
    return res.status(400).json({
      message: "Vendor & plan required"
    });
  }

  // 🔴 remove old active plan
  db.query(
    `UPDATE vendor_subscriptions SET status='expired'
     WHERE vendor_id=? AND status='active'`,
    [vendor_id],
    () => {
      db.query(
        `INSERT INTO vendor_subscriptions
         (vendor_id, plan_id, start_date, end_date, status)
         VALUES (?, ?, ?, ?, 'active')`,
        [
          vendor_id,
          plan_id,
          start_date || null,
          end_date || null
        ],
        (err, result) => {
          if (err) {
            console.error("ASSIGN VENDOR PLAN ERROR:", err);
            return res.status(500).json({
              message: "Assign vendor plan failed",
              error: err.sqlMessage
            });
          }

          res.json({
            message: "Vendor subscription assigned successfully",
            id: result.insertId
          });
        }
      );
    }
  );
};

/* =================================================
   GET USER SUBSCRIPTIONS (ADMIN)
================================================= */
exports.getUserSubscriptions = (req, res) => {
  db.query(
    `SELECT
        us.id,
        u.name AS user_name,
        u.email,
        sp.name AS plan_name,
        us.start_date,
        us.end_date,
        us.status
     FROM user_subscriptions us
     INNER JOIN users u ON us.user_id = u.id
     INNER JOIN subscription_plans sp ON us.plan_id = sp.id
     ORDER BY us.id DESC`,
    (err, results) => {
      if (err) {
        console.error("GET USER SUBSCRIPTIONS ERROR:", err);
        return res.status(500).json({
          message: "Failed to fetch user subscriptions"
        });
      }
      res.json(results);
    }
  );
};

/* =================================================
   GET VENDOR SUBSCRIPTIONS (ADMIN)
================================================= */
exports.getVendorSubscriptions = (req, res) => {
  db.query(
    `
    SELECT
      vs.id,
      v.shop_name AS vendor_name,
      sp.name AS plan_name,
      vs.status,
      vs.created_at
    FROM vendor_subscriptions vs
    LEFT JOIN vendors v ON vs.vendor_id = v.vendor_id
    LEFT JOIN subscription_plans sp ON vs.plan_id = sp.id
    ORDER BY vs.id DESC
    `,
    (err, results) => {
      if (err) {
        console.error("GET VENDOR SUBSCRIPTIONS ERROR:", err.sqlMessage);
        return res.status(500).json({
          message: "Failed to fetch vendor subscriptions",
          error: err.sqlMessage
        });
      }

      res.json(results);
    }
  );
};


/* =================================================
   UPDATE SUBSCRIPTION PLAN
================================================= */
exports.updatePlan = (req, res) => {
  const { id } = req.params;
  const { name, price, duration_days, features, status } = req.body;

  db.query(
    `UPDATE subscription_plans
     SET name=?, price=?, duration_days=?, features=?, status=?
     WHERE id=?`,
    [
      name,
      Number(price),
      Number(duration_days),
      JSON.stringify(features || {}),
      status || "active",
      id
    ],
    (err) => {
      if (err) {
        console.error("UPDATE PLAN ERROR:", err);
        return res.status(500).json({ message: "Update failed" });
      }
      res.json({ message: "Plan updated successfully" });
    }
  );
};

/* =================================================
   DELETE SUBSCRIPTION PLAN
================================================= */
exports.deletePlan = (req, res) => {
  const { id } = req.params;

  db.query(
    "START TRANSACTION",
    err => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: "Transaction start failed" });
      }

      // 🔥 1️⃣ delete user subscriptions
      db.query(
        "DELETE FROM user_subscriptions WHERE plan_id = ?",
        [id],
        err1 => {
          if (err1) {
            return db.query("ROLLBACK", () => {
              console.error(err1);
              res.status(500).json({ message: "User subscriptions delete failed" });
            });
          }

          // 🔥 2️⃣ delete vendor subscriptions
          db.query(
            "DELETE FROM vendor_subscriptions WHERE plan_id = ?",
            [id],
            err2 => {
              if (err2) {
                return db.query("ROLLBACK", () => {
                  console.error(err2);
                  res.status(500).json({ message: "Vendor subscriptions delete failed" });
                });
              }

              // 🔥 3️⃣ delete plan itself
              db.query(
                "DELETE FROM subscription_plans WHERE id = ?",
                [id],
                err3 => {
                  if (err3) {
                    return db.query("ROLLBACK", () => {
                      console.error(err3);
                      res.status(500).json({ message: "Plan delete failed" });
                    });
                  }

                  // ✅ ALL GOOD
                  db.query("COMMIT", () => {
                    res.json({
                      message: "Plan and all related subscriptions deleted permanently"
                    });
                  });
                }
              );
            }
          );
        }
      );
    }
  );
};
