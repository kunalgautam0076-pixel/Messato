const db = require("../config/db");

exports.getVendorOrders = async (req,res) => {

try{

const { vendorId } = req.params;

/* ================= VENDOR INFO ================= */

const [vendor] = await db.query(`
SELECT shop_name
FROM vendors
WHERE vendor_id = ?
`,[vendorId]);

/* ================= ORDERS ================= */

const [orders] = await db.query(`
SELECT
o.id AS order_id,
o.total_amount,
o.gst_amount,
o.vendor_earning,
o.admin_commission,
o.payment_method,
o.payment_status,
o.created_at,
u.name AS customer_name
FROM orders o
LEFT JOIN users u ON o.user_id = u.id
WHERE o.vendor_id = ?
ORDER BY o.created_at DESC
`,[vendorId]);

/* ================= SUMMARY ================= */

let revenue = 0;
let gst = 0;
let vendorEarn = 0;
let adminComm = 0;

orders.forEach(o=>{
revenue += Number(o.total_amount || 0);
gst += Number(o.gst_amount || 0);
vendorEarn += Number(o.vendor_earning || 0);
adminComm += Number(o.admin_commission || 0);
});

res.json({

vendorName: vendor[0]?.shop_name || "Vendor",

summary:{
totalOrders:orders.length,
revenue,
gst,
vendorEarn,
adminComm
},

orders

});

}catch(err){

console.error(err);

res.status(500).json({
message:"Vendor orders error"
});

}

};