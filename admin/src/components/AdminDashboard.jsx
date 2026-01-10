import React from "react";
import "./AdminDashboard.css";

const AdminDashboard = () => {
  const stats = [
    { title: "Total Users", value: 1240 },
    { title: "Total Vendors", value: 38 },
    { title: "Pending Vendors", value: 6 },
    { title: "Total Orders", value: 5421 },
    { title: "Today's Orders", value: 142 },
    { title: "Total Revenue", value: "₹2,45,000" },
    { title: "Admin Earnings", value: "₹48,000" }
  ];

  return (
    <div className="dashboard-container">
      <h2 className="dashboard-title">Admin Dashboard</h2>

      <div className="stats-grid">
        {stats.map((item, index) => (
          <div className="stat-card" key={index}>
            <p className="stat-title">{item.title}</p>
            <h3 className="stat-value">{item.value}</h3>
          </div>
        ))}
      </div>
    </div>
  );
};


export default AdminDashboard;
