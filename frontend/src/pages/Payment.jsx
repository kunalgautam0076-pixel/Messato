// import { useParams, useNavigate } from "react-router-dom";
// import { useEffect, useState } from "react";
// import "./Payment.css";
// import Navbar from "../components/navbar";

// const PaymentPage = () => {
//   const { orderId } = useParams();
//   const navigate = useNavigate();

//   const [amount, setAmount] = useState(null);
//   const [loading, setLoading] = useState(true);

//   // 🔹 Fetch order details safely
//   useEffect(() => {
//     const fetchOrder = async () => {
//       try {
//         const token = localStorage.getItem("token");

//         const res = await fetch(
//           `http://localhost:5000/api/orders/${orderId}`,
//           {
//             headers: {
//               Authorization: `Bearer ${token}`,
//             },
//           }
//         );

//         if (!res.ok) {
//           throw new Error("Order not found");
//         }

//         const data = await res.json();

//         // 🔒 BLOCK IF ALREADY PAID
//         if (data.payment_status === "Paid") {
//           alert("✅ Payment already completed for this order");
//           navigate("/my-orders");
//           return;
//         }

//         // 🔒 BLOCK IF ORDER NOT ACCEPTED
//         if (data.status !== "Accepted") {
//           alert("Payment is allowed only after vendor accepts the order");
//           navigate("/my-orders");
//           return;
//         }

//         // ✅ SAFE AMOUNT EXTRACTION
//         const fetchedAmount =
//           data.total_amount ??
//           data.totalAmount ??
//           data.order?.total_amount ??
//           data.order?.totalAmount;

//         setAmount(Number(fetchedAmount));
//       } catch (err) {
//         console.error(err);
//         alert("Unable to load order details");
//         navigate("/my-orders");
//       } finally {
//         setLoading(false);
//       }
//     };

//     if (orderId) {
//       fetchOrder();
//     }
//   }, [orderId, navigate]);

//   // 💳 Razorpay Payment
//   const handlePayment = async () => {
//     if (!orderId || !amount || amount < 1) {
//       alert("Payment is not available for this order");
//       navigate("/my-orders");
//       return;
//     }

//     try {
//       const res = await fetch(
//         "http://localhost:5000/api/payment/create-order",
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({
//             order_id: orderId,
//             amount: amount,
//           }),
//         }
//       );

//       const data = await res.json();

//       if (!res.ok) {
//         alert(data.message || "Unable to initiate payment");
//         return;
//       }

//       const options = {
//         key: data.key,
//         amount: amount * 100, // paise
//         currency: "INR",
//         name: "Messato",
//         description: "Food Order Payment",
//         order_id: data.razorpayOrderId,

//         handler: async function (response) {
//           const verifyRes = await fetch(
//             "http://localhost:5000/api/payment/verify",
//             {
//               method: "POST",
//               headers: { "Content-Type": "application/json" },
//               body: JSON.stringify({
//                 razorpay_order_id: response.razorpay_order_id,
//                 razorpay_payment_id: response.razorpay_payment_id,
//                 razorpay_signature: response.razorpay_signature,
//                 order_id: orderId,
//               }),
//             }
//           );

//           if (!verifyRes.ok) {
//             alert("Payment verification failed");
//             return;
//           }

//           alert("🎉 Thank you! Payment successful.");
//           navigate("/my-orders");
//         },

//         theme: { color: "#3399cc" },
//       };

//       const razorpay = new window.Razorpay(options);
//       razorpay.open();
//     } catch (err) {
//       console.error("Payment error:", err);
//       alert("Payment failed. Try again.");
//     }
//   };

//   if (loading) {
//     return <p className="center">Loading payment details...</p>;
//   }

//   return (
//     <div>
//       <Navbar />

//       <div className="payment-page">
//         <div className="payment-card">
//           <h2>Secure Payment</h2>

//           <div className="payment-info">
//             <div className="payment-row">
//               <span>Order ID</span>
//               <strong>#{orderId}</strong>
//             </div>

//             <div className="payment-row">
//               <span>Total Amount</span>
//               <strong className="amount">₹{amount}</strong>
//             </div>
//           </div>

//           <div className="divider"></div>

//           <button className="pay-btn" onClick={handlePayment}>
//             Pay Now
//           </button>

//           <p className="secure-text">🔒 100% Secure Payment</p>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default PaymentPage;
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import Navbar from "../components/navbar";
import "./Payment.css";

const PaymentPage = () => {
  const { orderId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paymentMode, setPaymentMode] = useState(null); // Razorpay | COD | UPI

  /* =========================
     FETCH ORDER DETAILS
  ========================= */
  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const token =
          localStorage.getItem("token") ||
          localStorage.getItem("userToken") ||
          localStorage.getItem("authToken");

        const res = await fetch(
          `http://localhost:5000/api/orders/${orderId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const data = await res.json();
        if (!res.ok) throw new Error(data.message);

        if (data.payment_status === "Paid") {
          alert("Payment already completed");
          navigate("/my-orders");
          return;
        }

        if (data.status !== "Accepted") {
          alert("Payment allowed only after vendor accepts order");
          navigate("/my-orders");
          return;
        }

        setOrder(data);
        setItems(data.items || []);
      } catch (err) {
        alert("Unable to load order: " + err.message);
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

    fetchOrder();
  }, [orderId, navigate, location.state]);

  /* =========================
     RAZORPAY / UPI
  ========================= */
  const handleOnlinePayment = async (method) => {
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
            amount: order.total_Math.round(amount * 100), // paise
            currency: "INR",
            receipt: orderId || `receipt_${Date.now()}`,
          }),
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      const options = {
        key: data.key,
        amount: order.total_amount * 100,
        currency: "INR",
        name: "Messato",
        description: "Food Order Payment",
        order_id: data.razorpayOrderId,

        handler: async function (response) {
          await fetch("http://localhost:5000/api/payment/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              order_id: orderId,
              payment_method: method,
            }),
          });

          alert("Payment successful");
          navigate("/my-orders");
        },
        theme: { color: "#ff6b00" },
      };

      new window.Razorpay(options).open();
    } catch {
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
        `http://localhost:5000/api/orders/${orderId}/payment`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            payment_method: "COD",
            payment_status: "Pending",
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
        <div className="payment-card">
          <h2>Checkout</h2>

          {/* 🧾 ITEMS */}
          <div className="order-items">
            {items.map((item) => (
              <div key={item.id} className="order-item">
                <img src={item.image} alt={item.name} />
                <div>
                  <p>{item.name}</p>
                  <small>
                    Qty: {item.quantity} × ₹{item.price}
                  </small>
                </div>
              </div>
            ))}
          </div>

          {/* 💰 TOTAL */}
          <div className="bill-row">
            <span>Total</span>
            <strong>₹{order.total_amount}</strong>
          </div>

          {/* 💳 SELECT PAYMENT */}
          <h3>Select Payment Method</h3>

          <div className="payment-options">
            <button onClick={() => setPaymentMode("Razorpay")}>
              💳 Razorpay
            </button>

            <button onClick={() => setPaymentMode("UPI")}>
              📱 UPI
            </button>

            <button onClick={() => setPaymentMode("COD")}>
              💵 Cash on Delivery
            </button>
          </div>

          {/* ▶ ACTION */}
          {paymentMode === "Razorpay" && (
            <button onClick={() => handleOnlinePayment("Razorpay")}>
              Pay with Razorpay
            </button>
          )}

          {paymentMode === "UPI" && (
            <button onClick={() => handleOnlinePayment("UPI")}>
              Pay with UPI
            </button>
          )}

          {paymentMode === "COD" && (
            <button onClick={handleCOD}>
              Place Order (COD)
            </button>
          )}

          <p className="secure-text">🔒 100% secure checkout</p>
        </div>
      </div>
    </>
  );
};

export default PaymentPage;


