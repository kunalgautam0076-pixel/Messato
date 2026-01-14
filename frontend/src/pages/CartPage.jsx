import { useEffect } from "react";
import "./CartPage.css";

const CartPage = ({ cart = [], setCart, isOpen, onClose }) => {

  // 🔒 Disable background scroll when cart opens
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  // ➕➖ Update quantity
  const updateQty = (id, type) => {
    if (!setCart) return;

    const updatedCart = cart
      .map((item) => {
        if (item.id !== id) return item;

        const qty =
          type === "inc" ? item.quantity + 1 : item.quantity - 1;

        return { ...item, quantity: qty };
      })
      .filter((item) => item.quantity > 0);

    setCart(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
  };

  // 💰 Calculate total
  const total = cart.reduce(
    (sum, item) => sum + (item.price || 0) * (item.quantity || 1),
    0
  );

  return (
    <>
      {/* Overlay */}
      {isOpen && <div className="cart-overlay" onClick={onClose} />}

      {/* Drawer */}
      <div className={`cart-drawer ${isOpen ? "open" : ""}`}>
        <h2>🛒 Your Cart</h2>

        {cart.length === 0 ? (
          <p className="empty">Your cart is empty</p>
        ) : (
          cart.map((item) => (
            <div key={item.id} className="cart-item">
              <span className="cart-name">{item.name}</span>

              <div className="qty">
                <button onClick={() => updateQty(item.id, "dec")}>−</button>
                <span>{item.quantity}</span>
                <button onClick={() => updateQty(item.id, "inc")}>+</button>
              </div>

              <span className="cart-price">
                ₹{item.price * item.quantity}
              </span>
            </div>
          ))
        )}

        {/* Footer */}
        <div className="cart-total">
          <strong>Total: ₹{total}</strong>
          <button
            className="checkout-btn"
            disabled={cart.length === 0}
          >
            Place Order
          </button>
        </div>
      </div>
    </>
  );
};

export default CartPage;
