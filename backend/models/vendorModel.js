const db = require("../config/db");
const bcrypt = require("bcryptjs");

// 🔹 CREATE VENDOR (MySQL)
exports.createVendor = async (data, callback) => {
  const {
    shopName,
    ownerName,
    email,
    phone,
    location,
    password
  } = data;

  // 1️⃣ Check if vendor exists
  db.query(
    "SELECT id FROM vendors WHERE email = ?",
    [email],
    async (err, results) => {
      if (err) return callback(err);

      if (results.length > 0) {
        return callback(new Error("VENDOR_EXISTS"));
      }

      try {
        // 2️⃣ Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 3️⃣ Insert vendor
        db.query(
          `INSERT INTO vendors 
           (shop_name, owner_name, email, phone, location, password, status)
           VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
          [
            shopName,
            ownerName,
            email,
            phone,
            location,
            hashedPassword
          ],
          (err, result) => {
            if (err) return callback(err);
            callback(null, {
              id: result.insertId
            });
          }
        );
      } catch (error) {
        callback(error);
      }
    }
  );
};

// 🔹 FIND VENDOR BY EMAIL (MySQL)
exports.findVendorByEmail = (email, callback) => {
  db.query(
    "SELECT * FROM vendors WHERE email = ?",
    [email],
    (err, results) => {
      if (err) return callback(err, null);

      // MySQL returns array
      callback(null, results[0] || null);
    }
  );
};
