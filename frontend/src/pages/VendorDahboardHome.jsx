import { useEffect, useState } from "react";
import axios from "axios";
import {
  PieChart, Pie, Cell,
  BarChart, Bar, XAxis, YAxis, Tooltip
} from "recharts";
import "./VendorDashboardHome.css";

const COLORS = ["#ff9800", "#4caf50", "#03a9f4", "#f44336"];

const VendorDashboardHome = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/vendor/dashboard", {
        withCredentials: true,
      })
      .then((res) => {
        console.log("Dashboard data 👉", res.data);
        setData(res.data);
      })
      .catch((err) => {
        console.error("Dashboard API error ❌", err);
        setError("Failed to load dashboard data");
      });
  }, []);

  if (error) return <p>{error}</p>;
  if (!data) return <p>Loading dashboard...</p>;

  // ✅ SAFE FALLBACKS
  const statusData = Object.entries(data.orderStatus || {}).map(
    ([name, value]) => ({ name, value })
  );

  const timeData = Object.entries(data.ordersByTime || {}).map(
    ([time, orders]) => ({ time, orders })
  );

  const reviews = data.reviews || [];

  return (
    <div className="vendor-dashboard-home">

      {/* KPI CARDS */}
      <div className="kpi-grid">
        <div className="kpi">Today Orders <b>{data.totalOrders ?? 0}</b></div>
        <div className="kpi">Delivered <b>{data.delivered ?? 0}</b></div>
        <div className="kpi">Pending <b>{data.pending ?? 0}</b></div>
        <div className="kpi">Revenue ₹<b>{data.revenue ?? 0}</b></div>
      </div>

      {/* CHARTS */}
      <div className="charts-grid">

        <div className="chart-card">
          <h3>Order Status</h3>
          {statusData.length === 0 ? (
            <p>No data</p>
          ) : (
            <PieChart width={260} height={260}>
              <Pie data={statusData} dataKey="value" outerRadius={90}>
                {statusData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          )}
        </div>

        <div className="chart-card">
          <h3>Orders by Time</h3>
          {timeData.length === 0 ? (
            <p>No data</p>
          ) : (
            <BarChart width={350} height={260} data={timeData}>
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="orders" />
            </BarChart>
          )}
        </div>

      </div>

      {/* REVIEWS */}
      <div className="reviews-card">
        <h3>Latest Reviews</h3>
        {reviews.length === 0 ? (
          <p>No reviews yet</p>
        ) : (
          reviews.map((r) => (
            <div key={r.id} className="review">
              ⭐ {r.rating} — {r.comment}
              <small>{r.user_name}</small>
            </div>
          ))
        )}
      </div>

    </div>
  );
};

export default VendorDashboardHome;
