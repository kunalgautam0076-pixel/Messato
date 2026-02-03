const db = require("../config/db");

/* =================================================
   GET ALL SUBSCRIPTION PLANS
================================================= */
exports.getPlans = async (req, res) => {
  try {
    const [results] = await db.promise().query(
      `SELECT 
        id,
        type,
        name,
        price,
        duration_days,
        features,
        status
       FROM subscription_plans
       ORDER BY id DESC`
    );

    const formatted = results.map(plan => {
      let parsedFeatures = {};

      if (typeof plan.features === "string") {
        try {
          parsedFeatures = JSON.parse(plan.features);
        } catch {
          parsedFeatures = {};
        }
      } else if (typeof plan.features === "object" && plan.features !== null) {
        parsedFeatures = plan.features;
      }

      return { ...plan, features: parsedFeatures };
    });

    res.json(formatted);
  } catch (err) {
    console.error("GET PLANS ERROR:", err);
    res.status(500).json({ message: "Failed to fetch plans" });
  }
};

/* =================================================
   CREATE SUBSCRIPTION PLAN
================================================= */
exports.createPlan = async (req, res) => {
  try {
    const { type, name, price, duration_days, features } = req.body;

    if (!type || !name || !price || !duration_days) {
      return res.status(400).json({ message: "All fields required" });
    }

    const [result] = await db.promise().query(
      `INSERT INTO subscription_plans
       (type, name, price, duration_days, features)
       VALUES (?, ?, ?, ?, ?)`,
      [
        type,
        name,
        Number(price),
        Number(duration_days),
        JSON.stringify(features || {})
      ]
    );

    res.json({
      message: "Plan created successfully",
      planId: result.insertId
    });
  } catch (err) {
    console.error("CREATE PLAN ERROR:", err);
    res.status(500).json({ message: "Plan creation failed" });
  }
};

/* =================================================
   ASSIGN USER PLAN
================================================= */
exports.assignUserPlan = async (req, res) => {
  try {
    const { user_id, plan_id, start_date, end_date } = req.body;

    if (!user_id || !plan_id) {
      return res.status(400).json({ message: "User & plan required" });
    }

    await db.promise().query(
      `UPDATE user_subscriptions SET status='expired'
       WHERE user_id=? AND status='active'`,
      [user_id]
    );

    await db.promise().query(
      `INSERT INTO user_subscriptions
       (user_id, plan_id, start_date, end_date, status)
       VALUES (?, ?, ?, ?, 'active')`,
      [user_id, plan_id, start_date || null, end_date || null]
    );

    res.json({ message: "User subscription assigned successfully" });
  } catch (err) {
    console.error("ASSIGN USER PLAN ERROR:", err);
    res.status(500).json({ message: "Assign user plan failed" });
  }
};

/* =================================================
   ASSIGN VENDOR PLAN
================================================= */
exports.assignVendorPlan = async (req, res) => {
  try {
    const { vendor_id, plan_id, start_date, end_date } = req.body;

    if (!vendor_id || !plan_id) {
      return res.status(400).json({ message: "Vendor & plan required" });
    }

    await db.promise().query(
      `UPDATE vendor_subscriptions SET status='expired'
       WHERE vendor_id=? AND status='active'`,
      [vendor_id]
    );

    const [result] = await db.promise().query(
      `INSERT INTO vendor_subscriptions
       (vendor_id, plan_id, start_date, end_date, status)
       VALUES (?, ?, ?, ?, 'active')`,
      [vendor_id, plan_id, start_date || null, end_date || null]
    );

    res.json({
      message: "Vendor subscription assigned successfully",
      id: result.insertId
    });
  } catch (err) {
    console.error("ASSIGN VENDOR PLAN ERROR:", err);
    res.status(500).json({ message: "Assign vendor plan failed" });
  }
};

/* =================================================
   GET USER SUBSCRIPTIONS (ADMIN)
================================================= */
exports.getUserSubscriptions = async (req, res) => {
  try {
    const [results] = await db.promise().query(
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
       ORDER BY us.id DESC`
    );

    res.json(results);
  } catch (err) {
    console.error("GET USER SUBSCRIPTIONS ERROR:", err);
    res.status(500).json({ message: "Failed to fetch user subscriptions" });
  }
};

/* =================================================
   GET VENDOR SUBSCRIPTIONS (ADMIN)
================================================= */
exports.getVendorSubscriptions = async (req, res) => {
  try {
    const [results] = await db.promise().query(
      `SELECT
        vs.id,
        v.shop_name AS vendor_name,
        sp.name AS plan_name,
        vs.status,
        vs.created_at
       FROM vendor_subscriptions vs
       LEFT JOIN vendors v ON vs.vendor_id = v.vendor_id
       LEFT JOIN subscription_plans sp ON vs.plan_id = sp.id
       ORDER BY vs.id DESC`
    );

    res.json(results);
  } catch (err) {
    console.error("GET VENDOR SUBSCRIPTIONS ERROR:", err);
    res.status(500).json({ message: "Failed to fetch vendor subscriptions" });
  }
};

/* =================================================
   UPDATE SUBSCRIPTION PLAN
================================================= */
exports.updatePlan = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, duration_days, features, status } = req.body;

    await db.promise().query(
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
      ]
    );

    res.json({ message: "Plan updated successfully" });
  } catch (err) {
    console.error("UPDATE PLAN ERROR:", err);
    res.status(500).json({ message: "Update failed" });
  }
};

/* =================================================
   DELETE SUBSCRIPTION PLAN
================================================= */
exports.deletePlan = async (req, res) => {
  const { id } = req.params;
  

  try {
    await conn.beginTransaction();

    await conn.query("DELETE FROM user_subscriptions WHERE plan_id=?", [id]);
    await conn.query("DELETE FROM vendor_subscriptions WHERE plan_id=?", [id]);
    await conn.query("DELETE FROM subscription_plans WHERE id=?", [id]);

    await conn.commit();
    res.json({ message: "Plan and all related subscriptions deleted permanently" });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ message: "Plan delete failed" });
  } finally {
    conn.release();
  }
};
