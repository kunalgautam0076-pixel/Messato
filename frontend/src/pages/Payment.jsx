import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import "./Payment.css";
import Navbar from "../components/navbar";

const PaymentPage = () => {
  const { orderId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [amount, setAmount] = useState(null);
  const [loading, setLoading] = useState(true);

  // 🔹 Fetch order details safely
  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const token =
          localStorage.getItem("token") ||
          localStorage.getItem("userToken") ||
          localStorage.getItem("authToken");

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

    /* ===================================================
       ✅ HANDLE /payment WITHOUT orderId
    =================================================== */
    if (!orderId && location.state?.total_amount) {
      setAmount(Number(location.state.total_amount));
      setLoading(false);
      return;
    }

    if (orderId) {
      fetchOrder();
    }
  }, [orderId, navigate, location.state]);

  // 💳 Razorpay Payment
  const handlePayment = async () => {
    if (!amount || amount < 1) {
      alert("Payment is not available for this order");
      navigate("/my-orders");
      return;
    }

    try {
      const token =
        localStorage.getItem("token") ||
        localStorage.getItem("userToken") ||
        localStorage.getItem("authToken");

      const res = await fetch(
        "http://localhost:5000/api/payment/create-order",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            // ✅ REQUIRED BY BACKEND
            order_id: orderId || `temp_${Date.now()}`, // 🔥 FIX
            amount: Math.round(amount * 100), // paise
            currency: "INR",
            receipt: orderId || `receipt_${Date.now()}`,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        console.error("Create order error:", data);
        alert(data.message || "Unable to initiate payment");
        return;
      }

      const options = {
        key: data.key,
        amount: data.amount,
        currency: "INR",
        name: "Messato",
        description: "Food Order Payment",
        order_id: data.razorpayOrderId,

        handler: async function (response) {
          const verifyRes = await fetch(
            "http://localhost:5000/api/payment/verify",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,

                // ✅ KEEP EXISTING DATA
                order_id: orderId || null,
                cart: location.state?.cart || null,
                total_amount: amount,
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
            {orderId && (
              <div className="payment-row">
                <span>Order ID</span>
                <strong>#{orderId}</strong>
              </div>
            )}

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
