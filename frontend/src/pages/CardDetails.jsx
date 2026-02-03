import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { useCart } from "../components/useCart";
import Navbar from "../components/navbar";
import "./CardDetails.css";


const CardDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, cart } = useCart();

  const [item, setItem] = useState(null);
  const [toast, setToast] = useState(false);

  useEffect(() => {
  axios
    .get(`http://localhost:5000/api/menu/item/${id}`)
    .then((res) => {
      console.log("ITEM API DATA:", res.data);
      setItem(res.data);
    })
    .catch((err) => {
      console.error("API ERROR:", err.response);
      setItem(null);
    });
}, [id]);


  if (!item) return <h2>Restaurant not found</h2>;

  const cartItem = cart.find((c) => c.id === item.id);

  const handleAddToCart = (e) => {
    e.stopPropagation();

    addToCart({
      id: item.id,
      vendor_id: Number(item.vendor_id),
      name: item.name,
      price: Number(item.price),
      image: item.image,
    });

    setToast(true);
    setTimeout(() => setToast(false), 2000);
    navigate("/cart");
  };

  return (
    <>
      <Navbar />

      <div className="details-page">
        {/* ===== RESTAURANT HEADER ===== */}
        <div className="restaurant-header">
          <div>
            <h1>{item.restaurant_name}</h1>
            <p className="sub">
              {item.cuisine} • {item.time}
            </p>
            <p className="location">{item.location}</p>
          </div>

          <div className="rating-box">
            <span>{item.rating} ★</span>
          </div>
        </div>

        {/* ===== MENU ITEM CARD ===== */}
        <div className="details-hero">
          <div className="details-image">
            <img src={item.image} alt={item.name} />
          </div>

          <div className="details-info">
            <h2>{item.name}</h2>
            <p className="cuisine">{item.cuisine}</p>

            <div className="price-box">₹{item.price}</div>

            {!cartItem ? (
              <button className="add-cart-btn" onClick={handleAddToCart}>
                ADD TO CART
              </button>
            ) : (
              <div className="add-cart-btn qty-mode">Added ✔</div>
            )}
          </div>
        </div>

        {toast && <div className="toast">✅ Added to cart</div>}
      </div>
    </>
  );
};

export default CardDetails;
