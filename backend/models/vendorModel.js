const db = require("../config/db");
const bcrypt = require("bcryptjs");

class Vendor {
  // =========================
  // CREATE VENDOR
  // =========================
  static async createVendor(data) {
    const {
      shopName,
      ownerName,
      email,
      phone,
      location,
      password,
    } = data;

    // 🔹 check if vendor exists
    const [existing] = await db.promise().query(
      "SELECT vendor_id FROM vendors WHERE LOWER(email) = LOWER(?)",
      [email]
    );

    if (existing.length > 0) {
      throw new Error("VENDOR_EXISTS");
    }

    // 🔹 hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 🔹 insert vendor
    await db.promise().query(
      `INSERT INTO vendors 
       (shop_name, owner_name, email, phone, location, password, status)
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
      [
        shopName,
        ownerName,
        email.toLowerCase(),
        phone,
        location,
        hashedPassword,
      ]
    );
  }

  // =========================
  // FIND VENDOR BY EMAIL
  // =========================
  static async findVendorByEmail(email) {
    const [rows] = await db.promise().query(
      "SELECT * FROM vendors WHERE LOWER(email) = LOWER(?)",
      [email]
    );

    return rows[0]; // undefined if not found
  }
}

module.exports = Vendor;
