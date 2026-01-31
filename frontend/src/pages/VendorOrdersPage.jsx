import { useEffect, useState } from "react";
import axios from "axios";
import "./VendorOrdersPage.css";

const VendorOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        "http://localhost:5000/api/vendor/orders",
        { withCredentials: true }
      );

      setOrders(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("FETCH ORDERS ERROR:", err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  // const updateStatus = async (id, order_status, reason = null) => {
  //   await axios.put(
  //     `http://localhost:5000/api/vendor/orders/${id}`,
  //     { order_status, reason },
  //     { withCredentials: true }
  //   );
  //   fetchOrders();
  // };

    const updateStatus = async (id, order_status, reason = null) => {
  try {
    await axios.put(
      `http://localhost:5000/api/vendor/orders/${id}`,
      {
        order_status: order_status, // ✅ explicitly defined
        reason: reason,
      },
      { withCredentials: true }
    );

    fetchOrders();
  } catch (err) {
    console.error("UPDATE STATUS ERROR:", err);
  }
};

  const summary = {
    total: orders.length,
    breakfast: orders.filter(o => o.meal_type === "breakfast").length,
    lunch: orders.filter(o => o.meal_type === "lunch").length,
    dinner: orders.filter(o => o.meal_type === "dinner").length,
    delivered: orders.filter(o => o.order_status === "Delivered").length,
    pending: orders.filter(o => o.order_status === "Pending").length,
    totalAmount: orders.reduce(
      (sum, o) => sum + Number(o.amount || 0),
      0
    ),
  };

  const renderTable = (title, data) => (
    <>
      <h3 className="section-title">{title}</h3>
      <table className="orders-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>User</th>
            <th>Mobile</th>
            <th>Address</th>
            <th>Amount</th>
              <th>Menu</th>
            <th>Payment</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {data.length === 0 && (
            <tr>
              <td colSpan="8" style={{ textAlign: "center" }}>
                No orders
              </td>
            </tr>
          )}

          {data.map(o => (
            <tr key={o.id}>
              <td>{o.id}</td>
              <td>{o.user_name || "-"}</td>
              <td>{o.phone || "-"}</td>
              <td>{o.address}</td>
              <td>₹ {o.amount}</td>
               <td>{o.item||"-"}</td>
              <td>
                <span className={`badge ${o.payment_status}`}>
                  {o.payment_status}
                </span>
              </td>
              <td>
                <span className={`badge ${o.order_status}`}>
                  {o.order_status}
                </span>
              </td>
              <td>
                {/* PENDING */}
                {o.order_status === "Pending" && (
                  <>
                    <button
                      className="accept-btn"
                      onClick={() => updateStatus(o.id, "Accepted")}
                    >
                      Accept
                    </button>

                    <button
                      className="reject-btn"
                      onClick={() => {
                        const reason = prompt("Reason for rejection?");
                        if (reason) {
                          updateStatus(o.id, "Cancelled", reason);
                        }
                      }}
                    >
                      Reject
                    </button>
                  </>
                )}

                {/* ACCEPTED */}
                {o.order_status === "Accepted" && (
                  <button
                    className="deliver-btn"
                    onClick={() => updateStatus(o.id, "Delivered")}
                  >
                    Mark Delivered
                  </button>
                )}

                {/* FINAL STATES */}
                {(o.order_status === "Delivered" ||
                  o.order_status === "Cancelled") && (
                  <span>-</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );

  if (loading) {
    return <div className="vendor-orders-page">Loading orders...</div>;
  }

  return (
    <div className="vendor-orders-page">
      <h2>Today’s Orders</h2>

      <div className="summary-grid">
        <div>Total Orders<br /><b>{summary.total}</b></div>
        <div>Breakfast<br /><b>{summary.breakfast}</b></div>
        <div>Lunch<br /><b>{summary.lunch}</b></div>
        <div>Dinner<br /><b>{summary.dinner}</b></div>
        <div className="green">Delivered<br /><b>{summary.delivered}</b></div>
        <div className="orange">Pending<br /><b>{summary.pending}</b></div>
        <div className="blue">Total ₹<br /><b>{summary.totalAmount}</b></div>
      </div>

      {renderTable("🍳 Breakfast Orders", orders.filter(o => o.meal_type === "breakfast"))}
      {renderTable("🍛 Lunch Orders", orders.filter(o => o.meal_type === "lunch"))}
      {renderTable("🌙 Dinner Orders", orders.filter(o => o.meal_type === "dinner"))}
    </div>
  );
};

export default VendorOrdersPage;
