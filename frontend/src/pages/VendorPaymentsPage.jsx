import { useEffect, useState } from "react";
import axios from "axios";
import "./VendorPaymentsPage.css";

const VendorPaymentsPage = () => {
  const [paymentsData, setPaymentsData] = useState([]);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [totalOrders, setTotalOrders] = useState(0);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [pendingAmount, setPendingAmount] = useState(0);

  const LIMIT = 10;

  const fetchPayments = async (pageNumber = 1) => {
    try {
      setLoading(true);

      const res = await axios.get(
        `http://localhost:5000/api/vendor/payments?page=${pageNumber}&limit=${LIMIT}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("vendorToken")}`,
          },
        }
      );

      const paymentsArray = Array.isArray(res.data.payments)
        ? res.data.payments
        : [];

      setPaymentsData(paymentsArray);
      setTotalOrders(res.data.totalOrders || 0);
      setTotalEarnings(res.data.totalEarnings || 0);
      setPendingAmount(res.data.totalPending || 0);
      setTotalPages(res.data.totalPages || 1);
      setPage(pageNumber);

    } catch (err) {
      console.error("FETCH PAYMENTS ERROR:", err);
      setPaymentsData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  fetchPayments(page);
}, [page]);


  if (loading) {
    return <p style={{ textAlign: "center" }}>Loading payments...</p>;
  }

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
          <h3>₹ {Number(totalEarnings).toFixed(2)}</h3>
        </div>

        <div className="summary-card orange">
          <p>Pending Amount</p>
          <h3>₹ {Number(pendingAmount).toFixed(2)}</h3>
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
              <tr key={p.payment_id}>
                <td>{p.order_id}</td>
                <td>{p.customer_name}</td>
                <td>₹ {Number(p.amount).toFixed(2)}</td>
                <td>{p.payment_mode}</td>
                <td>{p.payment_method}</td>
                <td>
                  <span className={`status ${p.payment_status?.toLowerCase()}`}>
                    {p.payment_status}
                  </span>
                </td>
                <td>{p.paidAt || "-"}</td>
                <td>
                  <button
                    className="view-btn"
                    onClick={() => setSelectedPayment(p)}
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div className="pagination">
          <button
            disabled={page === 1}
            onClick={() => fetchPayments(page - 1)}
          >
            Previous
          </button>

          <span>
            Page {page} of {totalPages}
          </span>

          <button
            disabled={page === totalPages}
            onClick={() => fetchPayments(page + 1)}
          >
            Next
          </button>
        </div>
      )}

      {/* MODAL */}
      {selectedPayment && (
        <div className="modal-overlay" onClick={() => setSelectedPayment(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3>Payment Details</h3>

            <p><b>Order ID:</b> {selectedPayment.order_id}</p>
            <p><b>Customer:</b> {selectedPayment.customer_name}</p>
            <p><b>Address:</b> {selectedPayment.address}</p>
            <p><b>Payment Mode:</b> {selectedPayment.payment_mode}</p>
            <p><b>Payment Method:</b> {selectedPayment.payment_method}</p>
            <p><b>Transaction ID:</b> {selectedPayment.txn_id}</p>
            <p><b>Paid At:</b> {selectedPayment.paidAt || "-"}</p>

            <h4>Total: ₹ {Number(selectedPayment.amount).toFixed(2)}</h4>

            <button onClick={() => setSelectedPayment(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VendorPaymentsPage;
