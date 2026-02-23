import { useCart } from "../components/useCart";
import "./Globalcartpopup.css";

const Globalcartpopup = () => {
  const { cart, setCartOpen } = useCart();

  /* ✅ TOTAL ITEMS COUNT */
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  /* ✅ TOTAL PRICE (optional) */
  const totalPrice = cart.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0
  );

  if (totalItems === 0) return null;

  return (
    <div
      className="global-cart-popup"
      onClick={() => setCartOpen(true)}
    >
      <div className="cart-popup-left">
        <h4>{totalItems} item{totalItems > 1 && "s"} added</h4>
        <p>₹{totalPrice}</p>
      </div>

      <button className="view-cart-btn">
        View Cart 🛒
      </button>
    </div>
  );
};

export default Globalcartpopup;