import { useSearchParams, useNavigate } from "react-router-dom";
import "./Payment.css";
import Navbar from "../components/navbar";

const PaymentPage = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const orderId = params.get("order_id");
  const amount = params.get("amount");

  const handlePayment = async () => {
    try {
      // 1️⃣ Create Razorpay order
      const res = await fetch("http://localhost:5000/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, order_id: orderId }),
      });

      const data = await res.json();

      // 2️⃣ Razorpay options
      const options = {
        key: data.key,
        amount: amount * 100,
        currency: "INR",
        name: "Messato",
        description: "Food Order Payment",
        order_id: data.razorpayOrderId,

        handler: async function (response) {
          // 3️⃣ Verify payment
          const verifyRes = await fetch(
            "http://localhost:5000/api/payment/verify",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                order_id: orderId,
              }),
            }
          );

          if (!verifyRes.ok) {
            alert("Payment verification failed");
            return;
          }

          // 4️⃣ 🔥 IMPORTANT: update order after payment
          await fetch(
            "http://localhost:5000/api/orders/payment-success",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                order_id: orderId,
                razorpay_payment_id: response.razorpay_payment_id,
              }),
            }
          );

          // 5️⃣ Redirect
          alert("Payment Successful 🎉");
          navigate("/my-orders"); // or "/dashboard"
        },

        theme: { color: "#3399cc" },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err) {
      console.error("Payment error:", err);
      alert("Payment failed. Try again.");
    }
  };

  return (
    <div>
      <Navbar />
      <div className="payment-page">
        <div className="payment-card">
          <h2>Secure Payment</h2>

          <div className="payment-info">
            <div className="payment-row">
              <span>Order ID</span>
              <strong>#{orderId}</strong>
            </div>

            <div className="payment-row">
              <span>Total Amount</span>
              <strong className="amount">₹{amount}</strong>
            </div>
          </div>

          <div className="divider"></div>

          <button className="pay-btn" onClick={handlePayment}>
            Pay Now
          </button>

          <p className="secure-text">🔒 100% Secure Payment</p>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;
