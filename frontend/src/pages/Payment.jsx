import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Navbar from "../components/navbar";
import "./Payment.css";


const PaymentPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paymentMode, setPaymentMode] = useState(null); // Razorpay | UPI | COD

  /* =========================
     FETCH ORDER DETAILS
  ========================= */
  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await fetch(
          `http://localhost:5000/api/orders/${orderId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const data = await res.json();
        if (!res.ok) throw new Error(data.message);

        // 🔒 Safety checks
        if (data.payment_status === "Paid") {
          alert("Payment already completed");
          navigate("/my-orders");
          return;
        }

        if (data.status !== "Accepted") {
          alert("Payment allowed only after vendor accepts the order");
          navigate("/my-orders");
          return;
        }

        setOrder(data);
        setItems(data.items || []);
      } catch (err) {
        alert("Unable to load order"+err);
        navigate("/my-orders");
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId, navigate]);

  /* =========================
     RAZORPAY / UPI PAYMENT
  ========================= */
  const handleOnlinePayment = async (method) => {
  try {
    // 🔹 Step 1: Create Razorpay Order
    const res = await fetch(
      "http://localhost:5000/api/payment/create-order",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          order_id: orderId,
          amount: order.total_amount,
        }),
      }
    );

    const data = await res.json();

    if (!res.ok) {
      alert("Unable to create payment order: " + data.message);
      return;
    }

    // 🔹 Step 2: Razorpay Options
    const options = {
      key: data.key,
      amount: order.total_amount * 100,
      currency: "INR",
      name: "Messato",
      description: "Food Order Payment",
      order_id: data.razorpayOrderId,

      handler: async (response) => {
        try {
          // 🔹 Step 3: Verify Payment on Backend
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

          const verifyData = await verifyRes.json();

          if (!verifyRes.ok) {
            alert("Payment verification failed: " + verifyData.message);
            return;
          }

          alert("Payment successful 🎉");
          navigate("/my-orders");

        } catch (err) {
          console.error("Verification error:", err);
          alert("Payment verification error");
        }
      },

      modal: {
        ondismiss: function () {
          alert("Payment popup closed");
        },
      },

      theme: { color: "#bad4f1" },
    };

    const razor = new window.Razorpay(options);
    razor.open();

  } catch (err) {
    console.error("Payment error:", err);
    alert("Payment failed");
  }
};


  /* =========================
     CASH ON DELIVERY
  ========================= */
  const handleCOD = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
  `http://localhost:5000/api/payment/update-method/${orderId}`,
  {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      payment_method: "COD",
    }),
  }
);


      if (!res.ok) throw new Error();

      alert("Order placed successfully (Cash on Delivery)");
      navigate("/my-orders");
    } catch {
      alert("Unable to place COD order");
    }
  };

  if (loading) return <p className="center">Loading...</p>;

  return (
    <>
      <Navbar />

      <div className="payment-page">
        <div className="payment-container">
          
          {/* LEFT – PRODUCT IMAGE */}
          {/* LEFT – PRODUCT IMAGE */}
<div className="product-preview">
  {items?.[0]?.image ? (
    <img
      src={items[0].image}
      alt={items[0].name}
      className="payment-food-img"
    />
  ) : (
    <div className="image-placeholder">
      Food Image
    </div>
  )}
</div>


          {/* RIGHT – DETAILS */}
          <div className="payment-card">
            <h2>Checkout</h2>

            {/* ITEMS */}
            <div className="order-items">
              {items.map((item) => (
                <div key={item.menu_id} className="order-item">
                <img
  src={item.image || "/placeholder-food.png"}
  alt={item.name}
  className="payment-item-img"
/>


                  <div>
                    <p>{item.name}</p>
                    <small>
                      Qty: {item.quantity} × ₹{item.price}
                    </small>
                    <div className="item-total">
                     <span>Total</span>
              <strong>₹{order.total_amount}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* TOTAL */}
            <div className="bill-row">
              <span>Total</span>
              <strong>₹{order.total_amount}</strong>
            </div>

            {/* PAYMENT METHODS */}
            <h3>Select Payment Method</h3>

            <div className="payment-options">
              <button
                className={paymentMode === "Razorpay" ? "active" : ""}
                onClick={() => setPaymentMode("Razorpay")}
              >
                Razorpay
              </button>

              <button
                className={paymentMode === "UPI" ? "active" : ""}
                onClick={() => setPaymentMode("UPI")}
              >
                 UPI
              </button>

              <button
                className={paymentMode === "COD" ? "active" : ""}
                onClick={() => setPaymentMode("COD")}
              >
                Cash on Delivery
              </button>
            </div>

            {/* ACTION BUTTON */}
            {paymentMode === "Razorpay" && (
              <button
                className="pay-btn1"
                onClick={() => handleOnlinePayment("Razorpay")}
              >
                Pay with Razorpay
              </button>
            )}

            {paymentMode === "UPI" && (
              <button
                className="pay-btn1"
                onClick={() => handleOnlinePayment("UPI")}
              >
                Pay with UPI
              </button>
            )}

            {paymentMode === "COD" && (
              <button
                className="pay-btn1"
                onClick={handleCOD}
              >
                Place Order (COD)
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
