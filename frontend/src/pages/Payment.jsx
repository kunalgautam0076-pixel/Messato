import { useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../components/useCart";
import Navbar from "../components/navbar";
import "./Payment.css";
import { useState } from "react";

const PaymentPage = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { clearCart } = useCart();

  const [paymentMode, setPaymentMode] = useState(null);
  const [loading, setLoading] = useState(false);
  const [failedOrderId, setFailedOrderId] = useState(null);
  const [paymentFailed, setPaymentFailed] = useState(false);

  const token = localStorage.getItem("token");

  if (!state) return <p className="center">Invalid access</p>;

  const { bill, mergedCart, address, meal_time } = state;

  /* ================= LOAD RAZORPAY ================= */

  const loadRazorpay = () =>
    new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);

      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  /* ================= CREATE ORDER ================= */

  const createOrder = async () => {
    if (!paymentMode) {
      alert("Please select payment method");
      return null;
    }

    if (!token) {
      alert("Session expired. Please login again.");
      navigate("/user-login");
      return null;
    }

    try {
      setLoading(true);

      const res = await fetch("http://localhost:5000/api/orders/place", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          cart: mergedCart.map((item) => ({
            id: item.id,
            vendor_id: item.vendor_id,
            quantity: item.quantity,
            price: item.price,
          })),
          total_amount: bill.grandTotal,
          meal_time,
          address,
          payment_method: paymentMode,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Order failed");
        return null;
      }

      return data.order_id;
    } catch (err) {
      alert("Order creation failed"+err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  /* ================= ONLINE PAYMENT ================= */

  const handleOnlinePayment = async () => {
    let orderId = failedOrderId;

    if (!orderId) {
      orderId = await createOrder();
    }

    if (!orderId) return;

    const razorpayLoaded = await loadRazorpay();
    if (!razorpayLoaded) {
      alert("Failed to load Razorpay");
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
            amount: bill.grandTotal,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok || !data?.key) {
        alert(data.message || "Payment initialization failed");
        return;
      }

      const options = {
        key: data.key,
        amount: data.amount,
        currency: "INR",
        name: "Messato",
        order_id: data.razorpayOrderId,

        handler: async (response) => {
          await fetch("http://localhost:5000/api/payment/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...response,
              order_id: orderId,
            }),
          });

          setPaymentFailed(false);
          setFailedOrderId(null);

          alert("🎉 Order placed successfully!");
          clearCart();
          navigate("/my-orders");
        },

        modal: {
          ondismiss: async () => {
            try {
              await fetch(
                "http://localhost:5000/api/payment/payment-failed",
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                  },
                  body: JSON.stringify({
                    order_id: orderId,
                    reason: "User cancelled Razorpay popup",
                  }),
                }
              );

              setFailedOrderId(orderId);
              setPaymentFailed(true);
            } catch (err) {
              console.log(err);
            }
          },
        },

        theme: { color: "#bad4f1" },
      };

      new window.Razorpay(options).open();
    } catch (err) {
      alert("Payment failed"+err);
    }
  };

  /* ================= COD ================= */

  const handleCOD = async () => {
    let orderId = failedOrderId;

    if (!orderId) {
      orderId = await createOrder();
    }

    if (!orderId) return;

    alert("🎉 Order placed successfully!");
    clearCart();
    navigate("/my-orders");
  };

  /* ================= UI ================= */

  return (
    <>
      <Navbar />

      <div className="payment-page">
        <div className="payment-container">

          <div className="product-preview">
            {mergedCart?.length > 0 && (
              <img
                src={mergedCart[0].image}
                alt=""
                className="payment-food-img"
              />
            )}
          </div>

          <div className="payment-card">
            <h2>Checkout</h2>

            <div className="order-items">
              {mergedCart.map((item) => (
                <div key={item.id} className="order-item">
                  <img src={item.image} className="payment-item-img" alt="" />
                  <div>
                    <p>{item.name}</p>
                    <small>
                      Qty: {item.quantity} × ₹{item.price}
                    </small>
                  </div>
                </div>
              ))}
            </div>

            <div className="bill-row">
              <span>Total</span>
              <strong>₹{bill.grandTotal}</strong>
            </div>

            <h3>Select Payment Method</h3>

            <div className="payment-options">
              <button
                className={paymentMode === "ONLINE" ? "active" : ""}
                onClick={() => setPaymentMode("ONLINE")}
              >
                Pay Online
              </button>

              <button
                className={paymentMode === "COD" ? "active" : ""}
                onClick={() => setPaymentMode("COD")}
              >
                Cash on Delivery
              </button>
            </div>

            {paymentFailed && (
              <p className="payment-failed-msg">
                ❌ Payment failed. Try again or choose Cash on Delivery.
              </p>
            )}

            {paymentMode === "ONLINE" && (
              <button
                className="pay-btn1"
                onClick={handleOnlinePayment}
                disabled={loading}
              >
                {loading
                  ? "Processing..."
                  : paymentFailed
                  ? "Retry Payment"
                  : `Pay ₹${bill.grandTotal}`}
              </button>
            )}

            {paymentMode === "COD" && (
              <button
                className="pay-btn1"
                onClick={handleCOD}
                disabled={loading}
              >
                {loading ? "Placing..." : "Place Order"}
              </button>
            )}

            <p className="secure-text">🔒 100% secure checkout</p>
          </div>

        </div>
      </div>
    </>
  );
};

export default PaymentPage;
