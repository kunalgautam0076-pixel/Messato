const express = require("express");
const router = express.Router();
const mysql = require("mysql2/promise");
const { URL } = require("url");
const { verifyUser } = require("../middleware/authMiddleware");

const dbUrl = new URL(process.env.MYSQL_SERVICE_URL);

const db = mysql.createPool({
  host: dbUrl.hostname,
  port: dbUrl.port,
  user: dbUrl.username,
  password: dbUrl.password,
  database: dbUrl.pathname.replace("/", ""),
  ssl: { rejectUnauthorized: false },
});

/* =========================
   GET SINGLE MENU ITEM BY ID
========================= */
router.get("/item/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(
      `
      SELECT
        m.id AS id,
        m.vendor_id AS vendor_id,
        m.name AS name,
        m.price AS price,
        m.image AS image,
        m.cuisine AS cuisine,
        m.meal_type AS time,
        v.rating AS rating
      FROM menu m
      JOIN vendors v ON m.vendor_id = v.vendor_id
      WHERE
        m.id = ?
        AND m.is_available = 1
        AND v.status = 'approved'
        AND v.is_active = 1
      `,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({ message: "Item not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error("Menu item fetch error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* =========================
   ADMIN → UPDATE FULL MENU
========================= */
router.put(
  "/menus/:menuId",
  verifyUser("admin"),
  async (req, res) => {
    try {
      let {
        name,
        description,
        price,
        cuisine,
        meal_type,
        food_type,
        category,
        is_available
      } = req.body;

      // 🔒 ENUM SAFETY
      if (!["Indian","South Indian","Punjabi","Maharashtrian","Other"].includes(cuisine)) {
        cuisine = "Indian";
      }

      if (!["Breakfast","Lunch","Dinner"].includes(meal_type)) {
        meal_type = "Lunch";
      }

      if (!["Veg","Non-Veg"].includes(food_type)) {
        food_type = "Veg";
      }

      // 🔒 NULL SAFETY
      description = description || null;
      category = category || null;
      is_available = is_available ? 1 : 0;

      await db.query(
        `
        UPDATE menu SET
          name = ?,
          description = ?,
          price = ?,
          cuisine = ?,
          meal_type = ?,
          food_type = ?,
          category = ?,
          is_available = ?
        WHERE id = ?
        `,
        [
          name,
          description,
          price,
          cuisine,
          meal_type,
          food_type,
          category,
          is_available,
          req.params.menuId
        ]
      );

      res.json({ success: true });
    } catch (err) {
      console.error("❌ MENU UPDATE ERROR:", err);
      res.status(500).json({
        message: "Menu update failed",
        error: err.message
      });
    }
  }
);



/* =========================
   ADMIN → DELETE MENU
========================= */
router.delete(
  "/menus/:menuId",
  verifyUser("admin"),
  async (req, res) => {
    try {
      const { menuId } = req.params;

      const [result] = await db.query(
        "DELETE FROM menu WHERE id = ?",
        [menuId]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Menu not found" });
      }

      res.json({ success: true, message: "Menu deleted successfully" });
    } catch (err) {
      console.error("❌ DELETE ERROR:", err);
      res.status(500).json({ message: "Delete failed" });
    }
  }
);


/* =========================
   GET MENU BY MEAL TYPE
   breakfast | lunch | dinner
   ⚠️ MUST BE LAST
========================= */
router.get("/:mealType", async (req, res) => {
  try {
    const mealType = req.params.mealType;

    const allowedMeals = ["Breakfast", "Lunch", "Dinner"];
    const formattedMeal =
      mealType.charAt(0).toUpperCase() +
      mealType.slice(1).toLowerCase();

    if (!allowedMeals.includes(formattedMeal)) {
      return res.status(400).json({ message: "Invalid meal type" });
    }

    const [rows] = await db.query(
      `
      SELECT
        m.id AS id,
        m.vendor_id AS vendor_id,
        m.name AS name,
        m.price AS price,
        m.image AS image,
        m.cuisine AS cuisine,
        m.meal_type AS time,
        v.rating AS rating
      FROM menu m
      JOIN vendors v ON m.vendor_id = v.vendor_id
      WHERE
        m.is_available = 1
        AND m.meal_type = ?
        AND v.status = 'approved'
        AND v.is_active = 1
      `,
      [formattedMeal]
    );

    res.json(rows);
  } catch (err) {
    console.error("Menu fetch error:", err);
    res.status(500).json({ message: "Server error" });
  }
});
/* =========================
   GET SINGLE MENU ITEM BY ID
========================= */
router.get("/item/:id", async (req, res) => {
  try {
    const [rows] = await db.query(
      `
      SELECT
        m.id AS id,
        m.vendor_id AS vendor_id,
        m.description AS description,
        m.name AS name,
        m.price AS price,
        m.image AS image,
        m.cuisine AS cuisine,
        m.meal_type AS time,
         m.meal_type AS time,

        v.rating AS rating,
        v.shop_name AS restaurant_name,
        v.phone AS vendor_phone,
        v.location,
        v.area,
        v.city
      FROM menu m
      JOIN vendors v ON m.vendor_id = v.vendor_id
      WHERE
        m.id = ?
        AND m.is_available = 1
        AND v.status = 'approved'
        AND v.is_active = 1
      `,
      [req.params.id]
    );

    if (!rows.length) {
      return res.status(404).json({ message: "Item not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error("MENU ITEM ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// router.get("/nearby", async (req, res) => {
//   try {
//     const { lat, lng, radius = 1 } = req.query;

//     if (!lat || !lng) {
//       return res.status(400).json({ message: "Lat & Lng required" });
//     }

//     const [rows] = await db.query(
//       `
//       SELECT *,
//       (
//         6371 * acos(
//           cos(radians(?)) *
//           cos(radians(latitude)) *
//           cos(radians(longitude) - radians(?)) +
//           sin(radians(?)) *
//           sin(radians(latitude))
//         )
//       ) AS distance
//       FROM vendors
//       HAVING distance <= ?
//       ORDER BY distance
//       `,
//       [lat, lng, lat, radius]
//     );

//     res.json({ services: rows });
//   } catch (err) {
//     console.error("Nearby vendors error:", err);
//     res.status(500).json({ message: "Server error" });
//   }
// });
/* =========================
   GET BREAKFAST NEARBY (WITHIN RADIUS)
========================= */
router.get("/breakfast/nearby", async (req, res) => {
  try {
    const { lat, lng, radius } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ message: "Latitude and longitude required" });
    }

    const r = Number(radius) || 1; // default 1 km

    const [rows] = await db.query(
      `
      SELECT
        m.id AS id,
        m.vendor_id AS vendor_id,
        m.name AS name,
        m.price AS price,
        m.image AS image,
        m.cuisine AS cuisine,
        m.meal_type AS time,
        v.rating AS rating,
        (
          6371 * ACOS(
            COS(RADIANS(?)) *
            COS(RADIANS(m.latitude)) *
            COS(RADIANS(m.longitude) - RADIANS(?)) +
            SIN(RADIANS(?)) *
            SIN(RADIANS(m.latitude))
          )
        ) AS distance
      FROM menu m
      JOIN vendors v ON m.vendor_id = v.vendor_id
      WHERE
        m.is_available = 1
        AND m.meal_type = 'Breakfast'
        AND v.status = 'approved'
        AND v.is_active = 1
        AND m.latitude IS NOT NULL
        AND m.longitude IS NOT NULL
      HAVING distance <= ?
      ORDER BY distance ASC
      `,
      [lat, lng, lat, r]
    );

    res.json(rows);
  } catch (err) {
    console.error("Breakfast nearby error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/lunch/nearby", async (req, res) => {
  try {
    const { lat, lng, radius } = req.query;
    if (!lat || !lng) {
      return res.status(400).json({ message: "Latitude and longitude required" });
    }

    const r = Number(radius) || 1;

    const [rows] = await db.query(
      `
      SELECT
        m.id,
        m.vendor_id,
        m.name,
        m.price,
        m.image,
        m.cuisine,
        m.meal_type AS time,
        v.rating,
        (
          6371 * ACOS(
            COS(RADIANS(?)) *
            COS(RADIANS(m.latitude)) *
            COS(RADIANS(m.longitude) - RADIANS(?)) +
            SIN(RADIANS(?)) *
            SIN(RADIANS(m.latitude))
          )
        ) AS distance
      FROM menu m
      JOIN vendors v ON m.vendor_id = v.vendor_id
      WHERE
        m.is_available = 1
        AND m.meal_type = 'Lunch'
        AND v.status = 'approved'
        AND v.is_active = 1
        AND m.latitude IS NOT NULL
        AND m.longitude IS NOT NULL
      HAVING distance <= ?
      ORDER BY distance
      `,
      [lat, lng, lat, r]
    );

    res.json(rows);
  } catch (err) {
    console.error("Lunch nearby error:", err);
    res.status(500).json({ message: "Server error" });
  }
});
router.get("/lunch/nearby", async (req, res) => {
  try {
    const { lat, lng, radius } = req.query;
    if (!lat || !lng) {
      return res.status(400).json({ message: "Latitude and longitude required" });
    }

    const r = Number(radius) || 1;

    const [rows] = await db.query(
      `
      SELECT
        m.id,
        m.vendor_id,
        m.name,
        m.price,
        m.image,
        m.cuisine,
        m.meal_type AS time,
        v.rating,
        (
          6371 * ACOS(
            COS(RADIANS(?)) *
            COS(RADIANS(m.latitude)) *
            COS(RADIANS(m.longitude) - RADIANS(?)) +
            SIN(RADIANS(?)) *
            SIN(RADIANS(m.latitude))
          )
        ) AS distance
      FROM menu m
      JOIN vendors v ON m.vendor_id = v.vendor_id
      WHERE
        m.is_available = 1
        AND m.meal_type = 'Lunch'
        AND v.status = 'approved'
        AND v.is_active = 1
        AND m.latitude IS NOT NULL
        AND m.longitude IS NOT NULL
      HAVING distance <= ?
      ORDER BY distance
      `,
      [lat, lng, lat, r]
    );

    res.json(rows);
  } catch (err) {
    console.error("Lunch nearby error:", err);
    res.status(500).json({ message: "Server error" });
  }
});
router.get("/dinner/nearby", async (req, res) => {
  try {
    const { lat, lng, radius } = req.query;
    if (!lat || !lng) {
      return res.status(400).json({ message: "Latitude and longitude required" });
    }

    const r = Number(radius) || 1;

    const [rows] = await db.query(
      `
      SELECT
        m.id,
        m.vendor_id,
        m.name,
        m.price,
        m.image,
        m.cuisine,
        m.meal_type AS time,
        v.rating,
        (
          6371 * ACOS(
            COS(RADIANS(?)) *
            COS(RADIANS(m.latitude)) *
            COS(RADIANS(m.longitude) - RADIANS(?)) +
            SIN(RADIANS(?)) *
            SIN(RADIANS(m.latitude))
          )
        ) AS distance
      FROM menu m
      JOIN vendors v ON m.vendor_id = v.vendor_id
      WHERE
        m.is_available = 1
        AND m.meal_type = 'Dinner'
        AND v.status = 'approved'
        AND v.is_active = 1
        AND m.latitude IS NOT NULL
        AND m.longitude IS NOT NULL
      HAVING distance <= ?
      ORDER BY distance
      `,
      [lat, lng, lat, r]
    );

    res.json(rows);
  } catch (err) {
    console.error("Dinner nearby error:", err);
    res.status(500).json({ message: "Server error" });
  }
});


/* =========================
   GET SUGGESTED ITEMS
========================= */
router.get("/suggestions/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(
      `
      SELECT
        m.id,
        m.name,
        m.price,
        m.image,
        m.cuisine,
        m.meal_type,
        v.shop_name,
        v.rating
      FROM menu m
      JOIN vendors v ON m.vendor_id = v.vendor_id
      WHERE
        m.cuisine = (
          SELECT cuisine FROM menu WHERE id = ?
        )
        AND m.id != ?
        AND m.is_available = 1
        AND v.status = 'approved'
        AND v.is_active = 1
      LIMIT 6
      `,
      [id, id]
    );

    res.json(rows);
  } catch (err) {
    console.error("Suggestion fetch error:", err);
    res.status(500).json({ message: "Server error" });
  }
});




module.exports = router;
