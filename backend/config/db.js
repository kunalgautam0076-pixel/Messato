const mongoose = require("mongoose");
require("dotenv").config();

/* =========================
   MONGODB CONNECTION
 ========================= */
const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URL) {
      throw new Error("❌ MONGODB_URL missing in .env");
    }
    await mongoose.connect(process.env.MONGODB_URL);
    console.log("✅ MongoDB Atlas connected (Mongoose)");
  } catch (err) {
    console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1);
  }
};

module.exports = { connectDB };
