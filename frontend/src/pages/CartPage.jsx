import { useNavigate } from "react-router-dom";
import "./CartPage.css";
import { useCart } from "../components/useCart";
import Navbar from "../components/navbar";

const CartPage = () => {
  const navigate = useNavigate();
  const { cart, updateQty, clearCart } = useCart();

  const location = JSON.parse(localStorage.getItem("USER_LOCATION") || "{}");

  /* ✅ SAFE MEAL TIMES (FILTER UNDEFINED) */
  const mealTimes = [
    ...new Set(
      cart
        .map(item => item.meal_time)
        .filter(Boolean) // 🔥 remove undefined/null
    ),
  ];

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  // ✅ PLACE ORDER HANDLER (FINAL & SAFE)
  // const handlePlaceOrder = async () => {
  //   try {
  //     // 🔑 FIX: token key fallback (prevents 401)
  //     const token =
  //       localStorage.getItem("token") ||
  //       localStorage.getItem("userToken") ||
  //       localStorage.getItem("authToken");

  //     if (!token) {
  //       alert("Please login first");
  //       navigate("/user-login");
  //       return;
  //     }

  //     const res = await fetch("http://localhost:5000/api/orders/place", {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //         Authorization: `Bearer ${token}`, // ✅ CORRECT
  //       },
  //       body: JSON.stringify({
  //         cart,
  //         total_amount: total,
  //       }),
  //     });

  //     const data = await res.json();

  //     if (!res.ok) {
  //       console.error("Place order failed:", data);
  //       alert(data.message || "Unable to proceed to payment");
  //       return;
  //     }

  //     // ❌ CART CLEAR YAHAN NAHI
  //     // ❌ MY-ORDERS YAHAN NAHI

  //     // ✅ PAYMENT PAGE PE REDIRECT
  //     navigate("/payment", {
  //       state: {
  //         cart,
  //         total_amount: total,
  //       },
  //     });
  //   } catch (error) {
  //     console.error("Place order error:", error);
  //     alert("Server error while placing order");
// const handleContinue = async () => {
//   if (!cart.length) return;

//   const token = localStorage.getItem("token");
//   const location = JSON.parse(localStorage.getItem("USER_LOCATION") || "{}");

//   try {
//     const res = await fetch("http://localhost:5000/api/orders", {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         Authorization: `Bearer ${token}`,
//       },
//       body: JSON.stringify({
//         items: cart,
//         delivery_address: location.address,
//         total_amount: total,
//       }),
//     });

//     if (!res.ok) throw new Error("Order failed");

//     await res.json(); // just consume response

//     clearCart();
//     navigate("/my-orders");

//   } catch (err) {
//     alert("Failed to place order");
//     console.error(err);
//   }
// };
const handleContinue = async () => {
  if (!cart.length) {
    alert("Cart is empty");
    return;
  }

  // derive meal_time safely from cart
  const meal_time = cart[0]?.meal_time;

  if (!meal_time) {
    alert("Meal time missing");
    return;
  }

  try {
    const res = await fetch("http://localhost:5000/api/orders/place", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({
        cart: cart,                         // ✅ REQUIRED
        total_amount: total,               // ✅ REQUIRED
        meal_time: meal_time,              // ✅ REQUIRED
        address: location.address,          // ✅ REQUIRED
        payment_method: "COD",
        order_type: "One-Time"
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message);
      return;
    }

    clearCart();
    navigate("/my-orders");

  } catch (err) {
    console.error("Order error:", err);
    alert("Something went wrong");
  }
};
  



  return (
    <>
      
      <Navbar />

  
      <div className="cart-page">
          <h1 className="cart-title">Your Cart</h1>

          {/* 🟡 EMPTY CART */}
        {cart.length === 0 ? (
            <div className="empty-cart">
            <h2>Your cart is empty 🛒</h2>
            <p>Add items from Breakfast, Lunch or Dinner</p>
            </div>
        ) : (
            <>
              <div className="cart-wrapper">
              {/* 🛒 CART ITEMS */}
              <div className="cart-list">
                  {cart.map((item, index) => {
                  const meal = item.meal_time || "Unknown";

                  return (
                      <div
                      key={item.id}
                      className="cart-item animate-in"
                      style={{ animationDelay: `${index * 0.08}s` }}
                    >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="cart-img"
                        />

                        <div className="cart-info">
                          <h4 className="item-name">{item.name}</h4>
  
                        {/* ✅ MEAL BADGE (SAFE) */}
                        <span
                          className={`meal-pill ${meal.toLowerCase()}`}
                        >
                          {meal}
                        </span>

                        <strong className="price">₹{item.price}</strong>
                      </div>

                      <div className="qty">
                        <button onClick={() => updateQty(item.id, "dec")}>
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button onClick={() => updateQty(item.id, "inc")}>
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 📦 ORDER SUMMARY */}
              <div className="summary-card animate-in">
                <h3>Order Summary</h3>

                <div className="summary-row">
                  <span>Total items</span>
                  <span>{cart.length}</span>
                </div>

                <div className="summary-row">
                  <span>Subtotal</span>
                  <span>₹{total}</span>
                </div>

                  <p className="summary-note">
                    Taxes & charges will be calculated at checkout
                  </p>
                </div>
  
              {/* 📍 DELIVERY DETAILS */}
              <div className="delivery-card animate-in">
                <h3>Delivery Details</h3>

                <div className="delivery-row">
                  <span>📍 Address</span>
                  <p>{location.address || "Location not set"}</p>
                </div>

                <div className="delivery-row">
                  <span>🍽 Meal time</span>

                  {mealTimes.length === 0 ? (
                    <p className="muted">Not specified</p>
                  ) : mealTimes.length === 1 ? (
                    <p>{mealTimes[0]}</p>
                  ) : (
                    <div className="meal-tags">
                      {mealTimes.map(mt => (
                        <span
                          key={mt}
                          className={`meal-tag ${mt.toLowerCase()}`}
                        >
                          {mt}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              </div>

            {/* 🔵 STICKY CHECKOUT BAR */}
            <div className="checkout-bar">
              <div className="checkout-total">
                <span>Total</span>
                <strong>₹{total}</strong>
              </div>

              <button className="checkout-btn" onClick={handleContinue}>
                Continue
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default CartPage;
