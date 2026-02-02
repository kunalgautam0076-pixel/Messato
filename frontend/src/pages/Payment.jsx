import { useLocation } from "react-router-dom";
import "./Payment.css";

const Payment = () => {
  const query = new URLSearchParams(useLocation().search);
  const orderId = query.get("order_id");
  const amount = query.get("amount");

  return (
    <div className="payment-wrapper">
      <h1 className="payment-heading">Secure Payment</h1>

      <div className="payment-glass-card">
        <div className="payment-info">
          <div className="info-row">
            <span>Order ID</span>
            <strong>#{orderId}</strong>
          </div>

          <div className="info-row">
            <span>Total Amount</span>
            <strong className="price">₹{amount}</strong>
          </div>
        </div>

        <div className="divider"></div>

        <button
          className="pay-now-btn"
          onClick={() => alert("Payment gateway coming next 🚀")}
        >
          Pay Now
        </button>

        <p className="secure-text">🔒 100% Secure Payment</p>
      </div>
    </div>
  );
};

export default Payment;


// import { useLocation } from "react-router-dom";
// import "./Payment.css";

// const Payment = () => {
//   const query = new URLSearchParams(useLocation().search);
//   const orderId = query.get("order_id");
//   const amount = query.get("amount");

//   const handlePayNow = async () => {
//     try {
//       const token = localStorage.getItem("token");

//       if (!token) {
//         alert("Please login again");
//         return;
//       }

//       // 🔹 1️⃣ Create Razorpay order (BACKEND ONLY)
//       const res = await fetch(
//         "http://localhost:5000/api/payment/create-order",
//         {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${token}`,
//           },
//           body: JSON.stringify({ amount: Number(amount) }),
//         }
//       );

//       if (!res.ok) {
//         const err = await res.text();
//         console.error("Order create failed:", err);
//         alert("Unable to start payment");
//         return;
//       }

//       const order = await res.json();

//       if (!order || !order.id) {
//         console.error("Invalid Razorpay order:", order);
//         alert("Payment initialization failed");
//         return;
//       }

//       // 🔹 2️⃣ Razorpay checkout options
//       const options = {
//         key: "rzp_test_xxxxx", // ✅ ONLY KEY_ID (NOT SECRET)
//         amount: order.amount,
//         currency: "INR",
//         name: "Messato",
//         description: "Tiffin Order Payment",
//         order_id: order.id,

//         handler: async function (response) {
//           try {
//             const verifyRes = await fetch(
//               "http://localhost:5000/api/payment/verify",
//               {
//                 method: "POST",
//                 headers: {
//                   "Content-Type": "application/json",
//                   Authorization: `Bearer ${token}`,
//                 },
//                 body: JSON.stringify({
//                   ...response,
//                   orderId,
//                 }),
//               }
//             );

//             if (!verifyRes.ok) {
//               alert("Payment verification failed");
//               return;
//             }

//             alert("Payment successful 🎉");
//           } catch (err) {
//             console.error("Verify error:", err);
//             alert("Payment verification error");
//           }
//         },

//         modal: {
//           ondismiss: function () {
//             console.log("Payment popup closed");
//           },
//         },

//         theme: {
//           color: "#2563eb",
//         },
//       };

//       // 🔹 3️⃣ Open Razorpay popup
//       const rzp = new window.Razorpay(options);
//       rzp.open();
//     } catch (err) {
//       console.error("Payment error:", err);
//       alert("Payment failed");
//     }
//   };

//   return (
//     <div className="payment-container">
//       <h2 className="payment-title">Payment</h2>

//       <div className="payment-info">
//         <p>
//           <span>Order ID</span>
//           <strong>{orderId}</strong>
//         </p>

//         <p>
//           <span>Amount</span>
//           <strong>₹{amount}</strong>
//         </p>
//       </div>

//       <button className="pay-btn" onClick={handlePayNow}>
//         Pay Now
//       </button>
//     </div>
//   );
// };

// export default Payment;
