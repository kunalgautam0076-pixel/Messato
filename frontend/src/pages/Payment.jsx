import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import "./Payment.css";
import Navbar from "../components/navbar";

const PaymentPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [amount, setAmount] = useState(null);
  const [loading, setLoading] = useState(true);

  // 🔹 Fetch order details safely
  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await fetch(
          `http://localhost:5000/api/orders/${orderId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!res.ok) {
          throw new Error("Order not found");
        }

        const data = await res.json();

        // 🔒 BLOCK IF ALREADY PAID
        if (data.payment_status === "Paid") {
          alert("✅ Payment already completed for this order");
          navigate("/my-orders");
          return;
        }

        // 🔒 BLOCK IF ORDER NOT ACCEPTED
        if (data.status !== "Accepted") {
          alert("Payment is allowed only after vendor accepts the order");
          navigate("/my-orders");
          return;
        }

        // ✅ SAFE AMOUNT EXTRACTION
        const fetchedAmount =
          data.total_amount ??
          data.totalAmount ??
          data.order?.total_amount ??
          data.order?.totalAmount;

        setAmount(Number(fetchedAmount));
      } catch (err) {
        console.error(err);
        alert("Unable to load order details");
        navigate("/my-orders");
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      fetchOrder();
    }
  }, [orderId, navigate]);

  // 💳 Razorpay Payment
  const handlePayment = async () => {
    if (!orderId || !amount || amount < 1) {
      alert("Payment is not available for this order");
      navigate("/my-orders");
      return;
    }

    try {
      const res = await fetch(
        "http://localhost:5000/api/payment/create-order",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            order_id: orderId,
            amount: amount,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Unable to initiate payment");
        return;
      }

      const options = {
        key: data.key,
        amount: amount * 100, // paise
        currency: "INR",
        name: "Messato",
        description: "Food Order Payment",
        order_id: data.razorpayOrderId,

        handler: async function (response) {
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

          alert("🎉 Thank you! Payment successful.");
          navigate("/my-orders");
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

  if (loading) {
    return <p className="center">Loading payment details...</p>;
  }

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
