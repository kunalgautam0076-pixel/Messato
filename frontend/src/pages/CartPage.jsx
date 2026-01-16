import { useNavigate } from "react-router-dom";
import "./CartPage.css";
import { useCart } from "../components/useCart";

const CartPage = () => {
  const navigate = useNavigate();
  const { cart, updateQty, clearCart } = useCart();

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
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
                    <button onClick={() => updateQty(item.id, "dec")}>−</button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateQty(item.id, "inc")}>+</button>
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
                onClick={() => navigate("/payment")}
              >
                Place Order
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default CartPage;
