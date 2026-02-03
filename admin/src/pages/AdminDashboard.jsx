
import { useEffect, useState } from "react";
import API from "../services/api";
import DashboardCharts from "./DashboardCharts";
import { FaUsers, FaShoppingCart, FaStore } from "react-icons/fa";
import { FaIndianRupeeSign } from "react-icons/fa6";
import "./AdminDashboard.css";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    users: 0,
    vendors: 0,
    orders: 0,
    revenue: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      /* =====================================================
         🔥 ADMIN TOKEN (SAFE FALLBACK – ADD ONLY)
      ===================================================== */
      const adminToken =
        localStorage.getItem("adminToken") ||
        localStorage.getItem("admin_token") ||
        localStorage.getItem("authToken") ||
        localStorage.getItem("token");

      // 🔍 DEBUG (remove later if you want)
      console.log("🔑 Admin token used:", adminToken);

      const res = await API.get("/admin/dashboard/stats", {
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });

      setStats({
        users: res?.data?.users || 0,
        vendors: res?.data?.vendors || 0,
        orders: res?.data?.orders || 0,
        revenue: res?.data?.revenue || 0,
      });
    } catch (err) {
      console.warn("❌ Dashboard API not reachable / Unauthorized", err);

      setStats({
        users: 0,
        vendors: 0,
        orders: 0,
        revenue: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <p className="dashboard-loading">Loading dashboard…</p>;
  }

  return (
    <div className="dashboard-wrapper">
      {/* HEADER */}
      <div className="dashboard-header">
        <h2>Dashboard</h2>
        <p>Platform overview and key metrics at a glance</p>
      </div>

      {/* STATS CARDS */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-info">
            <h3>{stats.users}</h3>
            <p>Total Users</p>
            <span className="positive">+5.7% from last month</span>
          </div>
          <div className="stat-icon blue">
            <FaUsers />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <h3>{stats.orders}</h3>
            <p>Total Orders</p>
            <span className="positive">+12.5% from last month</span>
          </div>
          <div className="stat-icon purple">
            <FaShoppingCart />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <h3>{stats.vendors}</h3>
            <p>Active Vendors</p>
            <span className="positive">+18 new this month</span>
          </div>
          <div className="stat-icon cyan">
            <FaStore />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <h3>₹{Number(stats.revenue).toLocaleString()}</h3>
            <p>Total Revenue</p>
            <span className="positive">+8.2% from last month</span>
          </div>
          <div className="stat-icon green">
            <FaIndianRupeeSign />
          </div>
        </div>
      </div>

      {/* CHARTS */}
      <DashboardCharts />
    </div>
  );
};

export default AdminDashboard;
