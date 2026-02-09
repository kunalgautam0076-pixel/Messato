

import { useState } from "react";
import "./VendorPaymentsPage.css";

const paymentsData = [
  {
    orderId: "ORD101",
    customer: "Rahul Sharma",
    amount: 120,
    paymentMode: "Online",
    paymentMethod: "UPI",
    paymentStatus: "Paid",
    deliveryStatus: "Delivered",
    paidAt: "18 Jan 2026, 12:45 PM",
    orderTime: "18 Jan 2026, 12:10 PM",
    txnId: "TXN98456321",
    address: "Hinjewadi Phase 2, Pune",
    items: [
      { name: "Veg Thali", qty: 1, price: 80 },
      { name: "Roti", qty: 2, price: 40 },
    ],
  },
  {
    orderId: "ORD102",
    customer: "Sneha Patil",
    amount: 150,
    paymentMode: "Offline",
    paymentMethod: "Cash",
    paymentStatus: "Pending",
    deliveryStatus: "Delivered",
    paidAt: "-",
    orderTime: "18 Jan 2026, 1:20 PM",
    txnId: "-",
    address: "Wakad, Pune",
    items: [{ name: "Special Thali", qty: 1, price: 150 }],
  },
];

const VendorPaymentsPage = () => {
  const [selectedPayment, setSelectedPayment] = useState(null);

  const totalOrders = paymentsData.length;
  const totalEarnings = paymentsData
    .filter((p) => p.paymentStatus === "Paid")
    .reduce((sum, p) => sum + p.amount, 0);

  const pendingAmount = paymentsData
    .filter((p) => p.paymentStatus !== "Paid")
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="payments-page">
      <h2 className="page-title">Payments Overview</h2>

      {/* SUMMARY */}
      <div className="summary-grid">
        <div className="summary-card">
          <p>Total Orders</p>
          <h3>{totalOrders}</h3>
        </div>
        <div className="summary-card green">
          <p>Total Earnings</p>
          <h3>₹ {totalEarnings}</h3>
        </div>
        <div className="summary-card orange">
          <p>Pending Amount</p>
          <h3>₹ {pendingAmount}</h3>
        </div>
      </div>

      {/* TABLE */}
      <div className="table-wrapper">
        <table className="payment-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Amount</th>
              <th>Mode</th>
              <th>Method</th>
              <th>Status</th>
              <th>Paid At</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {paymentsData.map((p) => (
              <tr key={p.orderId}>
                <td>{p.orderId}</td>
                <td>{p.customer}</td>
                <td>₹ {p.amount}</td>
                <td>{p.paymentMode}</td>
                <td>{p.paymentMethod}</td>
                <td>
                  <span className={`status ${p.paymentStatus.toLowerCase()}`}>
                    {p.paymentStatus}
                  </span>
                </td>
                <td>{p.paidAt}</td>
                <td>
                  <button
                    className="view-btn"
                    onClick={() => setSelectedPayment(p)}
                  >
                    View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 🔥 VIEW DETAILS MODAL */}
      {selectedPayment && (
        <div className="modal-overlay" onClick={() => setSelectedPayment(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3>Payment Details</h3>

            <p><b>Order ID:</b> {selectedPayment.orderId}</p>
            <p><b>Customer:</b> {selectedPayment.customer}</p>
            <p><b>Address:</b> {selectedPayment.address}</p>
            <p><b>Payment Mode:</b> {selectedPayment.paymentMode}</p>
            <p><b>Payment Method:</b> {selectedPayment.paymentMethod}</p>
            <p><b>Transaction ID:</b> {selectedPayment.txnId}</p>
            <p><b>Paid At:</b> {selectedPayment.paidAt}</p>

            <h4>Items</h4>
            <ul>
              {selectedPayment.items.map((item, i) => (
                <li key={i}>
                  {item.name} × {item.qty} — ₹ {item.price}
                </li>
              ))}
            </ul>

            <h4>Total: ₹ {selectedPayment.amount}</h4>

            <button onClick={() => setSelectedPayment(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VendorPaymentsPage;
