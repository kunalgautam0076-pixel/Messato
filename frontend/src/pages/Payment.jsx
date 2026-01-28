import { useLocation } from "react-router-dom";

const Payment = () => {
  const query = new URLSearchParams(useLocation().search);
  const orderId = query.get("order_id");
  const amount = query.get("amount");

  return (
    <div style={{ padding: 40 }}>
      <h2>Payment</h2>
      <p><strong>Order ID:</strong> {orderId}</p>
      <p><strong>Amount:</strong> ₹{amount}</p>

      <button
        onClick={() => alert("Payment gateway coming next")}
      >
        Pay Now
      </button>
    </div>
  );
};

export default Payment;
