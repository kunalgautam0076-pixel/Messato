const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const authRoutes = require("./routes/authRoutes");

const adminAuthRoutes = require("./routes/adminAuth");
const adminDashboardRoutes = require("./routes/adminDashboard");
const adminUsersRoutes = require("./routes/adminUsers");



const otpRoutes=require("./routes/otpRoutes")


dotenv.config();

const app = express();

app.use(express.json());


// const otpStore = {};
// dend otp
// app.post("/api/send-otp", (req, res) => {
//   const { phone } = req.body;


//   const otp = Math.floor(100000 + Math.random() * 900000);
//   otpStore[phone] = otp;

//   console.log("OTP for", phone, ":", otp);

//   res.json({ message: "OTP sent" });
// });
// // verify otp
// app.post("/api/verify-otp", (req, res) => {
//   const { phone, otp } = req.body;

//   if (otpStore[phone] == otp) {
//     delete otpStore[phone];
//     return res.json({ message: "OTP verified" });
//   }

//   res.status(400).json({ message: "Invalid OTP" });
// });
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);

app.use("/api/admin", adminAuthRoutes);
app.use("/api/admin", adminDashboardRoutes);
app.use("/api/admin", adminUsersRoutes);

app.use("/api", otpRoutes);


const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`🚀 Server running on port ${PORT}`)
);

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/vendor", require("./routes/vendorRoutes"));

