import "./MyOrder.css";
import { useEffect, useState } from "react";
import Navbar from "../components/navbar";
import Footer from "../components/footer";

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // 🔹 Fetch orders (JWT based)
  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setOrders([]);
        setLoading(false);
        return;
      }

      const res = await fetch("http://localhost:5000/api/orders/my-orders", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error("Unauthorized");
      }

      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load orders", err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // 🔹 Cancel order
  const cancelOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;

    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
        `http://localhost:5000/api/orders/cancel/${orderId}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            cancel_reason: "User cancelled order",
          }),
        }
      );

      if (!res.ok) {
        const err = await res.json();
        alert(err.message || "Cannot cancel this order");
        return;
      }

      // 🔄 Refresh orders after cancel
      fetchOrders();
    } catch  {
      alert("Unable to cancel order");
    }
  };

  if (loading) {
    return (
      <div className="orders-container">
        <p>Loading your orders...</p>
      </div>
    );
  }

  return (
    <div>
      <Navbar />

      <div className="orders-container">
        <h2>📦 My Orders</h2>

        {/* EMPTY STATE */}
        {orders.length === 0 && (
          <div className="empty-orders">
            <p className="empty-icon">🍽️</p>
            <h3>No orders yet</h3>
            <p>
              Looks like you haven’t placed any orders yet.
              <br />
              Start exploring and order your favorite tiffin!
            </p>
          </div>
        )}

        {/* ORDERS LIST */}
        {orders.map((order) => (
          <div key={order.id} className="order-card">
            <div className="order-top">
              <span>
                <strong>Order ID:</strong> #{order.id}
              </span>

              <span className={`status ${order.status.toLowerCase()}`}>
                {order.status}
              </span>
            </div>

            {/* ORDER TIME */}
            <p className="date">
              Ordered at:{" "}
              {new Date(order.created_at).toLocaleString()}
            </p>

            {/* ORDER ITEMS */}
            <ul className="order-items-list">
              {order.items && order.items.length > 0 ? (
                order.items.map((item, index) => (
                  <li key={index}>
                    {item.name} × {item.quantity}
                  </li>
                ))
              ) : (
                <li>No items found</li>
              )}
            </ul>

            {/* ORDER FOOTER */}
            <div className="order-bottom">
              <span className="amount">
                ₹{order.total_amount}
              </span>

              {/* ✅ Cancel allowed only for Pending / Accepted */}
              {["Pending", "Accepted"].includes(order.status) && (
                <button
                  className="cancel-btn"
                  onClick={() => cancelOrder(order.id)}
                >
                  Cancel Order
                </button>
              )}

              {/* STATUS MESSAGES */}
              {order.status === "Accepted" && (
                <span className="info">
                  🍳 Your tiffin is being prepared
                </span>
              )}
              {order.status === "Delivered" && (
                <span className="success">
                  ✅ Delivered successfully
                </span>
              )}
              {order.status === "Cancelled" && (
                <span className="danger">
                  ❌ Order cancelled
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      <Footer />
    </div>
  );
};

export default MyOrders;
