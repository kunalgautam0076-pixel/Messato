import { useEffect, useState, useCallback } from "react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid
} from "recharts";
import "./VendorEarning.css";

const VendorEarnings = () => {

  const [data, setData] = useState(null);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [withdrawing, setWithdrawing] = useState(false);

  /* ================= FETCH PANEL ================= */

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const res = await fetch(
        "http://localhost:5000/api/orders/wallet/panel",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const json = await res.json();

      json.graph = (json.graph || []).map(item => ({
        ...item,
        date: new Date(item.date).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
        }),
      }));

      setData(json);

    } catch (err) {
      console.error(err);
      alert("Failed to load earnings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  /* ================= WITHDRAW ================= */

  const handleWithdraw = async () => {

    const withdrawAmount = Number(amount);

    if (!withdrawAmount) return alert("Enter amount");
    if (withdrawAmount < 100) return alert("Minimum ₹100");
    if (withdrawAmount > data.availableBalance)
      return alert("Insufficient balance");

    try {
      setWithdrawing(true);

      const token = localStorage.getItem("token");

      const res = await fetch(
        "http://localhost:5000/api/orders/wallet/withdraw",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ amount: withdrawAmount }),
        }
      );

      const result = await res.json();

      alert(result.message);
      setAmount("");
      fetchData();

    } catch {
      alert("Withdrawal failed");
    } finally {
      setWithdrawing(false);
    }
  };

  if (loading) return <h3>Loading earnings...</h3>;

  return (
    <div className="earnings-container">

      {/* ================= TOP CARDS ================= */}
      <div className="wallet-grid">

        <Card title="Total Earning" value={data.totalEarned} />

        <Card title="Available Balance" value={data.availableBalance} />

        <Card title="Processing" value={data.processingBalance} />

        <Card title="Withdrawn" value={data.withdrawn} />

        <Card title="Admin COD Commission"
              value={`- ₹ ${data.codCommission}`}
              red
        />

        <Card title="Today" value={data.today} />
        <Card title="This Week" value={data.weekly} />
        <Card title="This Month" value={data.monthly} />

      </div>

      {/* ================= GRAPH ================= */}
      <div className="chart-card">
        <h3>Last 7 Days Earnings</h3>

        {data.graph?.length === 0 ? (
          <p>No earnings yet</p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.graph}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="amount"
                stroke="#22c55e"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* ================= WITHDRAW ================= */}
      <div className="withdraw-card">

        <h3>Withdraw Amount</h3>

        <input
          type="number"
          placeholder="Enter amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        <button
          onClick={handleWithdraw}
          disabled={withdrawing}
        >
          {withdrawing ? "Processing..." : "Request Withdrawal"}
        </button>

        <small>Minimum ₹100 • Max ₹100 per day</small>

      </div>

      {/* ================= TRANSACTIONS ================= */}
      <div className="table-card">

        <h3>Recent Transactions</h3>

        {data.transactions?.length === 0 ? (
          <p>No transactions yet</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {data.transactions.map((t, i) => (
                <tr key={i}>
                  <td>{t.type}</td>

                  <td className={t.amount < 0 ? "red" : "green"}>
                    ₹ {Math.abs(t.amount)}
                  </td>

                  <td>{t.status}</td>

                  <td>
                    {new Date(t.created_at)
                      .toLocaleDateString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

      </div>

    </div>
  );
};

export default VendorEarnings;


/* ================= CARD COMPONENT ================= */

const Card = ({ title, value, red }) => (
  <div className={`wallet-card ${red ? "red-card" : ""}`}>
    <p>{title}</p>
    <h2>₹ {value}</h2>
  </div>
);