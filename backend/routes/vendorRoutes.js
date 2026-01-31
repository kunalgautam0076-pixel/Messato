const express = require("express");
const router = express.Router();
const vendorController = require("../controllers/vendorController");

router.post("/signup", vendorController.vendorSignup);
router.post("/login", vendorController.vendorLogin);
router.get("/nearby", async (req, res) => {
  const { lat, lng } = req.query;

  const [rows] = await db.execute(`
    SELECT *,
    (6371 * acos(
      cos(radians(${lat})) *
      cos(radians(latitude)) *
      cos(radians(longitude) - radians(${lng})) +
      sin(radians(${lat})) *
      sin(radians(latitude))
    )) AS distance
    FROM vendors
    HAVING distance <= 1
  `);

  res.json(rows);
});
module.exports = router;
