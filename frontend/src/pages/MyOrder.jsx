import "./MyOrder.css";

const orders = [
  {
    id: "ORD101",
    date: "12 Jan 2026",
    items: ["Veg Thali", "Dal Fry", "Roti"],
    amount: 180,
    status: "Delivered",
  },
  {
    id: "ORD102",
    date: "10 Jan 2026",
    items: ["Paneer Butter Masala", "Naan"],
    amount: 220,
    status: "Cancelled",
  },
  {
    id: "ORD103",
    date: "08 Jan 2026",
    items: ["Idli Sambhar", "Vada"],
    amount: 90,
    status: "Delivered",
  },
];

const MyOrders = () => {
  return (
    <div className="orders-container">
      <h2>📦 My Orders</h2>

      {orders.map((order) => (
        <div key={order.id} className="order-card">
          <div className="order-top">
            <span><strong>Order ID:</strong> {order.id}</span>
            <span className={`status ${order.status.toLowerCase()}`}>
              {order.status}
            </span>
          </div>

          <p className="date">{order.date}</p>

          <ul>
            {order.items.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

          <div className="order-bottom">
            <span>₹{order.amount}</span>
            <button>View Details</button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default MyOrders;
