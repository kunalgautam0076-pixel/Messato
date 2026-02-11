
import "./VendorPaymentsPage.css";

const paymentsData = [
  {
    id: "ORD101",
    user: "Rahul Sharma",
    amount: 120,
    method: "UPI",
    paymentStatus: "Paid",
    deliveryStatus: "Delivered",
    date: "18 Jan 2026"
  },
  {
    id: "ORD102",
    user: "Sneha Patil",
    amount: 150,
    method: "Cash",
    paymentStatus: "Pending",
    deliveryStatus: "Delivered",
    date: "18 Jan 2026"
  },
  {
    id: "ORD103",
    user: "Amit Verma",
    amount: 90,
    method: "UPI",
    paymentStatus: "Paid",
    deliveryStatus: "Delivered",
    date: "17 Jan 2026"
  }
];

const VendorPaymentsPage = () => {
  const totalOrders = paymentsData.length;
  const deliveredOrders = paymentsData.filter(
    (p) => p.deliveryStatus === "Delivered"
  ).length;

  const totalEarnings = paymentsData
    .filter((p) => p.paymentStatus === "Paid")
    .reduce((sum, p) => sum + p.amount, 0);

  const pendingAmount = paymentsData
    .filter((p) => p.paymentStatus === "Pending")
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="payments-page">

      <h2 className="page-title">Payments Overview</h2>

      {/* SUMMARY CARDS */}
      <div className="summary-grid">
        <div className="summary-card">
          <p>Total Orders</p>
          <h3>{totalOrders}</h3>
        </div>

        <div className="summary-card">
          <p>Delivered Orders</p>
          <h3>{deliveredOrders}</h3>
        </div>

        <div className="summary-card green">
          <p>Total Earnings</p>
          <h3>₹ {Number(totalEarnings).toFixed(2)}</h3>
        </div>

        <div className="summary-card orange">
          <p>Pending Amount</p>
          <h3>₹ {Number(pendingAmount).toFixed(2)}</h3>
        </div>
      </div>

      {/* PAYMENT TABLE */}
      <div className="table-wrapper">
        <table className="payment-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>User</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Payment</th>
              <th>Delivery</th>
              <th>Date</th>
            </tr>
          </thead>

          <tbody>
            {paymentsData.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.user}</td>
                <td>₹ {item.amount}</td>
                <td>{item.method}</td>
                <td>
                  <span
                    className={`status ${
                      item.paymentStatus === "Paid" ? "paid" : "pending"
                    }`}
                  >
                    {item.paymentStatus}
                  </span>
                </td>
                <td>
                  <span className="status delivered">
                    {item.deliveryStatus}
                  </span>
                </td>
                <td>{item.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
};

export default VendorPaymentsPage;
