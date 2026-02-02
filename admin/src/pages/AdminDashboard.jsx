// import { useEffect, useState } from "react";
// import API from "../services/api";
// import "./AdminDashboard.css";
// import DashboardCharts from "./DashboardCharts";


// const AdminDashboard = () => {
//   const [stats, setStats] = useState({
//     users: 0,
//     vendors: 0,
//     orders: 0,
//     revenue: 0,
//   });

//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     fetchDashboard();
//   }, []);

//   const fetchDashboard = async () => {
//     try {
//       const res = await API.get("/admin/dashboard/stats");
//       setStats(res.data);
//     } catch (err) {
//       console.error(err);
//       setError("Failed to load dashboard data");
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (loading) return <p className="dashboard-loading">Loading dashboard…</p>;
//   if (error) return <p className="dashboard-error">{error}</p>;

//   return (
//     <div className="dashboard">
//       <h2 className="dashboard-title">Admin Dashboard</h2>

//       <div className="cards">
//         <div className="card">
//           <span>Total Users</span>
//           <h3>{stats.users}</h3>
//         </div>

//         <div className="card">
//           <span>Total Vendors</span>
//           <h3>{stats.vendors}</h3>
//         </div>

//         <div className="card">
//           <span>Total Orders</span>
//           <h3>{stats.orders}</h3>
//         </div>

//         <div className="card">
//           <span>Total Revenue</span>
//           <h3>₹{stats.revenue}</h3>
//         </div>
//       </div>
     
//          <DashboardCharts />
//     </div>
    
//   );
// };

// export default AdminDashboard;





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
      // ✅ ADMIN TOKEN (IMPORTANT)
      const adminToken = localStorage.getItem("adminToken");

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
      console.warn("Dashboard API not reachable");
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
