

const sqlite3 = require("sqlite3").verbose();
const db = new sqlite3.Database("./database/mess.db");

exports.createVendor = (vendor, callback) => {
  const { shopName, ownerName, email, phone, location, password } = vendor;

  const sql = `
    INSERT INTO vendors (shopName, ownerName, email, phone, location, password)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.run(sql, [shopName, ownerName, email, phone, location, password], callback);
};

exports.findVendorByEmail = (email, callback) => {
  const sql = `SELECT * FROM vendors WHERE email = ?`;
  db.get(sql, [email], callback);
};
