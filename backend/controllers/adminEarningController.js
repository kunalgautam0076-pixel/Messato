const Order = require("../models/Order");
const Vendor = require("../models/Vendor");
const VendorProfile = require("../models/VendorProfile");
const mongoose = require("mongoose");

exports.getAdminEarnings = async (req, res) => {
  const filter = req.query.filter || "all";

  // Build date filter
  const now = new Date();
  const dateFilter = {};
  if (filter === "today") {
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    dateFilter.created_at = { $gte: startOfDay };
  } else if (filter === "month") {
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    dateFilter.created_at = { $gte: startOfMonth };
  }

  try {
    // Platform summary
    const orders = await Order.find({ 
      $or: [
        { payment_status: { $in: ["Paid", "paid", "Success", "success"] } },
        { status: "Delivered" }
      ],
      ...dateFilter 
    });

    let totalRevenue = 0, totalGST = 0, adminProfit = 0, vendorEarnings = 0;
    orders.forEach(o => {
      totalRevenue += Number(o.total_amount || 0);
      totalGST += Number(o.gst_amount || 0);
      adminProfit += Number(o.admin_commission || 0);
      vendorEarnings += Number(o.vendor_earning || 0);
    });

    // Vendor ranking (top 5 by revenue)
    const vendorRankingRaw = await Order.aggregate([
      { 
        $match: { 
          $or: [
            { payment_status: { $in: ["Paid", "paid", "Success", "success"] } },
            { status: "Delivered" }
          ], 
          ...dateFilter 
        } 
      },
      { $group: { _id: "$vendor_id", revenue: { $sum: "$total_amount" }, orders: { $sum: 1 } } },
      { $sort: { revenue: -1 } },
      { $limit: 5 }
    ]);

    const vendorRanking = await Promise.all(vendorRankingRaw.map(async v => {
      const profile = await VendorProfile.findOne({ vendor_id: v._id });
      return { shop_name: profile?.shop_name || "N/A", revenue: v.revenue, orders: v.orders };
    }));

    // Get ALL approved vendors
    const allVendors = await Vendor.find({ status: "approved" });

    // Vendor revenue breakdown
    const vendorRevenue = await Promise.all(allVendors.map(async (vendor) => {
      const stats = await Order.aggregate([
        { 
          $match: { 
            vendor_id: vendor._id,
            $or: [
              { payment_status: { $in: ["Paid", "paid", "Success", "success"] } },
              { status: "Delivered" }
            ],
            ...dateFilter
          } 
        },
        {
          $group: {
            _id: "$vendor_id",
            total_orders: { $sum: 1 },
            revenue: { $sum: "$total_amount" },
            vendor_earnings: { $sum: "$vendor_earning" },
            admin_commission: { $sum: "$admin_commission" },
            payment_method: { $last: "$payment_method" },
            payment_status: { $last: "$payment_status" }
          }
        }
      ]);

      const profile = await VendorProfile.findOne({ vendor_id: vendor._id });
      const stat = stats[0] || { 
        total_orders: 0, 
        revenue: 0, 
        vendor_earnings: 0, 
        admin_commission: 0,
        payment_method: "N/A",
        payment_status: "N/A"
      };

      return {
        ...stat,
        id: vendor._id,
        vendor_id: vendor._id,
        shop_name: profile?.shop_name || "N/A"
      };
    }));

    // Sort by revenue descending
    vendorRevenue.sort((a, b) => b.revenue - a.revenue);

    res.json({
      summary: { totalOrders: orders.length, totalRevenue, totalGST, adminProfit, vendorEarnings },
      vendorRanking,
      vendorRevenue
    });

  } catch (error) {
    console.error("Admin Earnings Error:", error);
    res.status(500).json({ message: "Earnings fetch failed", error: error.message });
  }
};