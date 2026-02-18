import { useEffect, useState } from "react";
import { useCart } from "../components/useCart";   // ⭐ add this
import "./Globalcartpopup.css";

const Globalcartpopup = () => {
  const [data, setData] = useState(null);
  const { setCartOpen } = useCart();  // ⭐ access drawer control

  useEffect(() => {
    const handler = (e) => {
      setData(e.detail);

      setTimeout(() => {
        setData(null);
      }, 2000);
    };

    window.addEventListener("show-cart-popup", handler);
    return () => window.removeEventListener("show-cart-popup", handler);
  }, []);

  if (!data) return null;

  return (
    <div
      className="global-cart-popup"
      onClick={() => setCartOpen(true)}   // ⭐ OPEN DRAWER
    >
      <img src={data.image} alt={data.name} />

      <div>
        <h4>{data.name}</h4>
        <p>₹{data.price}</p>
        <span>Item added sucessfully</span>
      </div>
    </div>
  );
};

export default Globalcartpopup;
