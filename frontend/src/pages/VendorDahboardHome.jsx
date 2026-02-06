
import { useEffect, useState } from "react";
import axios from "axios";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import "./VendorDashboardHome.css";

const COLORS = ["#3b82f6", "#22c55e", "#f97316", "#ef4444"];

const VendorDashboardHome = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/vendor/dashboard", {
        withCredentials: true,
      })
      .then((res) => setData(res.data))
      .catch(() => setError("Failed to load dashboard"));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!data) return <p className="loading">Loading dashboard...</p>;

  const statusData = Object.entries(data.orderStatus || {}).map(
    ([name, value]) => ({ name, value })
  );

  const timeData = Object.entries(data.ordersByTime || {}).map(
    ([time, orders]) => ({ time, orders })
  );

  return (
    <div className="vendor-dashboard-home">

      {/* HEADER */}
      <div className="dashboard-header">
        <h2>Dashboard</h2>
        <p>Platform overview and key metrics</p>
      </div>

      {/* KPI CARDS */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <span>Today Orders</span>
          <h3>{data.totalOrders ?? 0}</h3>
        </div>

        <div className="kpi-card">
          <span>Delivered</span>
          <h3>{data.delivered ?? 0}</h3>
        </div>

        <div className="kpi-card">
          <span>Pending</span>
          <h3>{data.pending ?? 0}</h3>
        </div>

        <div className="kpi-card highlight">
          <span>Revenue</span>
          <h3>₹ {data.revenue ?? 0}</h3>
        </div>
      </div>

      {/* CHARTS */}
      <div className="charts-grid">
        <div className="chart-card">
          <h4>Order Status</h4>
          {statusData.length === 0 ? (
            <p className="nodata">No data</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={statusData} dataKey="value" outerRadius={90}>
                  {statusData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="chart-card">
          <h4>Orders by Time</h4>
          {timeData.length === 0 ? (
            <p className="nodata">No data</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={timeData}>
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="orders" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* REVIEWS */}
      <div className="reviews-card">
        <h4>Latest Reviews</h4>
        {data.reviews?.length ? (
          data.reviews.map((r) => (
            <div key={r.id} className="review">
              ⭐ {r.rating}
              <p>{r.comment}</p>
              <small>{r.user_name}</small>
            </div>
          ))
        ) : (
          <p className="nodata">No reviews yet</p>
        )}
      </div>
    </div>
  );
};

export default VendorDashboardHome;
