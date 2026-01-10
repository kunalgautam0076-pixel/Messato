const db = require("../config/db");
const bcrypt = require("bcryptjs");

exports.createVendor = async (data, callback) => {
  const { shopName, ownerName, email, phone, location, password } = data;

  db.get(
    "SELECT id FROM vendors WHERE email = ?",
    [email],
    async (err, vendor) => {
      if (err) return callback(err);

      if (vendor) {
        return callback(new Error("VENDOR_EXISTS"));
      }

      try {
        // 🔐 hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        db.run(
          `INSERT INTO vendors 
          (shop_name, owner_name, email, phone, location, password, status)
          VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
          [shopName, ownerName, email, phone, location, hashedPassword],
          function (err) {
            if (err) return callback(err);
            callback(null);
          }
        );
      } catch (error) {
        callback(error);
      }
    }
  );
};
exports.findVendorByEmail = (email, callback) => {
  db.get(
    "SELECT * FROM vendors WHERE email = ?",
    [email],
    callback
  );
};
