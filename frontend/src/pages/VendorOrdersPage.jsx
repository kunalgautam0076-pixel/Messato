

import "./VendorOrdersPage.css";

/* ===== MOCK TODAY ORDERS DATA ===== */
const orders = {
  breakfast: [
    {
      id: "B101",
      user: "Rahul Sharma",
      phone: "98xxxx321",
      address: "Hinjewadi, Pune",
      items: "Poha",
      qty: 1,
      amount: 40,
      payment: "Paid",
      status: "Pending"
    },
    {
      id: "B102",
      user: "Sneha Patil",
      phone: "97xxxx654",
      address: "Wakad, Pune",
      items: "Idli Sambhar",
      qty: 2,
      amount: 100,
      payment: "Paid",
      status: "Delivered"
    }
  ],

  lunch: [
    {
      id: "L201",
      user: "Amit Verma",
      phone: "99xxxx876",
      address: "Baner, Pune",
      items: "Veg Thali",
      qty: 1,
      amount: 130,
      payment: "Pending",
      status: "Pending"
    }
  ],

  dinner: [
    {
      id: "D301",
      user: "Neha Joshi",
      phone: "96xxxx432",
      address: "Aundh, Pune",
      items: "Paneer Butter Masala",
      qty: 1,
      amount: 160,
      payment: "Paid",
      status: "Pending"
    }
  ]
};

const VendorOrdersPage = () => {
  const allOrders = [
    ...orders.breakfast,
    ...orders.lunch,
    ...orders.dinner
  ];

  const totalOrders = allOrders.length;
  const delivered = allOrders.filter(o => o.status === "Delivered").length;
  const pending = allOrders.filter(o => o.status === "Pending").length;
  const totalAmount = allOrders.reduce((sum, o) => sum + o.amount, 0);

  const renderTable = (title, data) => (
    <>
      <h3 className="section-title">{title}</h3>

      <table className="orders-table">
        <thead>
          <tr>
            <th>Order ID</th>
            <th>User</th>
            <th>Mobile</th>
            <th>Address</th>
            <th>Items</th>
            <th>Qty</th>
            <th>Amount</th>
            <th>Payment</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {data.map(order => (
            <tr key={order.id}>
              <td>{order.id}</td>
              <td>{order.user}</td>
              <td>{order.phone}</td>
              <td>{order.address}</td>
              <td>{order.items}</td>
              <td>{order.qty}</td>
              <td>₹ {order.amount}</td>
              <td>
                <span className={`badge ${order.payment.toLowerCase()}`}>
                  {order.payment}
                </span>
              </td>
              <td>
                <span className={`badge ${order.status.toLowerCase()}`}>
                  {order.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );

  return (
    <div className="vendor-orders-page">

      <h2 className="page-title">Today’s Orders</h2>

      {/* SUMMARY */}
      <div className="summary-grid">
        <div className="summary-card">Total Orders<br /><b>{totalOrders}</b></div>
        <div className="summary-card">Breakfast<br /><b>{orders.breakfast.length}</b></div>
        <div className="summary-card">Lunch<br /><b>{orders.lunch.length}</b></div>
        <div className="summary-card">Dinner<br /><b>{orders.dinner.length}</b></div>
        <div className="summary-card green">Delivered<br /><b>{delivered}</b></div>
        <div className="summary-card orange">Pending<br /><b>{pending}</b></div>
        <div className="summary-card blue">Total ₹<br /><b>{totalAmount}</b></div>
      </div>

      {/* TABLES */}
      {renderTable("🍳 Breakfast Orders", orders.breakfast)}
      {renderTable("🍛 Lunch Orders", orders.lunch)}
      {renderTable("🌙 Dinner Orders", orders.dinner)}

    </div>
  );
};

export default VendorOrdersPage;
