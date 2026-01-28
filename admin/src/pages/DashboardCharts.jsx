import { useEffect, useState } from "react";
import API from "../services/api";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LineElement,
  BarElement,
  PointElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";
import "./DashboardCharts.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  LineElement,
  BarElement,
  PointElement,
  Tooltip,
  Legend
);

const DashboardCharts = () => {
  const [type, setType] = useState("monthly");
  const [revenue, setRevenue] = useState([]);
  const [orders, setOrders] = useState([]);
  const REFRESH_INTERVAL = 30000; // 30 seconds

  /* ================= REVENUE ================= */
  useEffect(() => {
    let intervalId;

    const loadRevenue = async () => {
      try {
        const res = await API.get(`/admin/charts/revenue?type=${type}`);
        setRevenue(res?.data || []);
      } catch (err) {
        console.warn("Revenue chart API not reachable");
        setRevenue([]);
      }
    };

    loadRevenue();
    intervalId = setInterval(loadRevenue, REFRESH_INTERVAL);

    return () => clearInterval(intervalId);
  }, [type]);

  /* ================= ORDERS ================= */
  useEffect(() => {
    let intervalId;

    const loadOrders = async () => {
      try {
        const res = await API.get("/admin/charts/orders");
        setOrders(res?.data || []);
      } catch (err) {
        console.warn("Orders chart API not reachable");
        setOrders([]);
      }
    };

    loadOrders();
    intervalId = setInterval(loadOrders, REFRESH_INTERVAL);

    return () => clearInterval(intervalId);
  }, []);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: { position: "top" },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: "#e5e7eb" },
      },
      x: {
        grid: { display: false },
      },
    },
  };

  return (
    <div className="dashboard-section">
      <div className="chart-grid">
        {/* REVENUE */}
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <h4>Revenue Trend</h4>
              <p>{type} revenue overview</p>
            </div>

            <div className="chart-tabs">
              {["monthly", "weekly", "daily"].map((t) => (
                <button
                  key={t}
                  className={type === t ? "active" : ""}
                  onClick={() => setType(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="chart-canvas">
            <Line
              data={{
                labels: revenue.map((i) => i.label),
                datasets: [
                  {
                    label: "Revenue (₹)",
                    data: revenue.map((i) => i.value),
                    borderColor: "#2563eb",
                    backgroundColor: "rgba(37,99,235,0.15)",
                    tension: 0.4,
                    fill: true,
                    pointRadius: 4,
                  },
                ],
              }}
              options={options}
            />
          </div>
        </div>

        {/* ORDERS */}
        <div className="chart-card">
          <h4>Orders Overview</h4>
          <p>Weekly orders overview</p>

          <div className="chart-canvas">
            <Bar
              data={{
                labels: orders.map((i) => i.label),
                datasets: [
                  {
                    label: "Orders",
                    data: orders.map((i) => i.value),
                    backgroundColor: "#2563eb",
                    borderRadius: 6,
                    maxBarThickness: 40,
                  },
                ],
              }}
              options={options}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardCharts;
