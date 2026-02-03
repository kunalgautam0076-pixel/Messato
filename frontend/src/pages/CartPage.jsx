import { useNavigate } from "react-router-dom";
import "./CartPage.css";
import { useCart } from "../components/useCart";
import Navbar from "../components/navbar";
// import { jwtDecode } from "jwt-decode";

import { getValidToken } from "../utils/auth";

// import Footer from "../components/footer";

const CartPage = () => {
  const navigate = useNavigate();
  const { cart, updateQty, clearCart } = useCart();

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
  // ✅ PLACE ORDER HANDLER (FIXED)
const handlePlaceOrder = async () => {
  try {
    const token = getValidToken(); // ✅ CENTRALIZED

    if (!token) {
      alert("Session expired. Please login again.");
      navigate("/user-login");
      return;
    }

    const res = await fetch("http://localhost:5000/api/orders/place", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        cart,
        total_amount: total,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message || "Unable to place order");
      return;
    }

    clearCart();
    navigate("/my-orders");
  } catch (error) {
    console.error(error);
    alert("Server error while placing order");
  }
};



  return (
    <div>
      <Navbar />

      <div className="cart-page">
        <h1>Your Cart</h1>

        {cart.length === 0 ? (
          <p className="empty">Your cart is empty</p>
        ) : (
          <>
            <div className="cart-list">
              {cart.map((item) => (
                <div key={item.id} className="cart-item">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="cart-img"
                  />

                  <div className="cart-info">
                    <h4>{item.name}</h4>
                    <p>₹{item.price}</p>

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

                  <strong className="item-total">
                    ₹{item.price * item.quantity}
                  </strong>
                </div>
              ))}
            </div>

            <div className="cart-footer">
              <h2>Total: ₹{total}</h2>

              <div className="cart-actions">
                <button className="clear-btn" onClick={clearCart}>
                  Clear Cart
                </button>

                <button
                  className="checkout-btn"
                  onClick={handlePlaceOrder}
                >
                  Place Order
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* <Footer /> */}
    </div>
  );
};

export default CartPage;
