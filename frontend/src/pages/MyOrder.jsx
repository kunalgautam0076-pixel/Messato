import "./MyOrder.css";
import { useEffect, useState } from "react";
import Navbar from "../components/navbar";
import Footer from "../components/footer";

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // 🔹 Fetch orders
  const fetchOrders = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/orders/my-orders", {
        credentials: "include",
      });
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
    if (!window.confirm("Cancel this order?")) return;

    try {
      await fetch(
        `http://localhost:5000/api/orders/cancel/${orderId}`,
        {
          method: "PUT",
          credentials: "include",
        }
      );
      fetchOrders();
    } catch {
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
   <div> <Navbar/>
    <div className="orders-container">
      
      <h2>📦 My Orders</h2>

      {/* ✅ EMPTY STATE */}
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

      {/* ✅ ORDERS LIST */}
      {orders.map((order) => (
        <div key={order.order_id} className="order-card">
          <div className="order-top">
            <span>
              <strong>Order ID:</strong> {order.id}
            </span>
            <span className={`status ${order.status.toLowerCase()}`}>
              {order.status}
            </span>
          </div>

          <p className="date">
            {new Date(order.created_at).toDateString()}
          </p>

          <ul>
            {JSON.parse(order.items || "[]").map((item, index) => (
              <li key={index}>{item.name}</li>
            ))}
          </ul>

          <div className="order-bottom">
            <span>₹{order.total_amount}</span>

            {order.status === "PLACED" && (
              <button onClick={() => cancelOrder(order.id)}>
                Cancel Order
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
<Footer/>
    </div>
  );
};

export default MyOrders;
