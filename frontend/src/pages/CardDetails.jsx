import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { useCart } from "../components/useCart";
import Navbar from "../components/navbar";
import "./CardDetails.css";

const CardDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // ✅ include updateQty
  const { addToCart, cart, updateQty } = useCart();

  const [item, setItem] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [toast, setToast] = useState(false);

  /* ================= FETCH ITEM ================= */
  useEffect(() => {
    axios
      .get(`http://localhost:5000/api/menu/item/${id}`)
      .then((res) => setItem(res.data))
      .catch(() => setItem(null));
  }, [id]);

  /* ================= FETCH SUGGESTIONS ================= */
  useEffect(() => {
    if (!item?.id) return;

    axios
      .get(`http://localhost:5000/api/menu/suggestions/${item.id}`)
      .then((res) => setSuggestions(res.data || []))
      .catch(() => setSuggestions([]));
  }, [item]);

  if (!item) return <h2>Restaurant not found</h2>;

  const cartItem = cart.find((c) => c.id === item.id);

  const vendorName =
    item.shop_name || item.restaurant_name || "Tiffin Service";

  const mealTime = item.meal_type || item.time || "Anytime";

  /* ================= ADD TO CART ================= */
 const handleAddToCart = () => {
  addToCart({
    id: item.id,
    vendor_id: Number(item.vendor_id),
    name: item.name,
    price: Number(item.price),
    image: item.image,
    meal_time: item.meal_type || item.time,
  });

  // ✅ SHOW GLOBAL POPUP
  window.dispatchEvent(
    new CustomEvent("show-cart-popup", {
      detail: {
        name: item.name,
        price: item.price,
        image: item.image,
      },
    })
  );

  // existing toast (keep it if you want both)
  setToast(true);
  setTimeout(() => setToast(false), 2000);
};


  /* ================= SUGGESTION CLICK ================= */
  const handleSuggestItemClick = (suggestionId) => {
    navigate(`/card-details/${suggestionId}`);
  };

  return (
    <>
      <Navbar />

      <div className="pdp-container">

        {/* ================= LEFT ================= */}
        <div className="pdp-left">

          <div className="pdp-image-section">
            <img src={item.image} alt={item.name} />
          </div>

          {!cartItem ? (
            <button
              className="add-cart-btn1 full"
              onClick={handleAddToCart}
            >
              Add to cart
            </button>
          ) : (
            <div className="card-qty-control">
              <button onClick={() => updateQty(item.id, "dec")}>−</button>
              <span>{cartItem.quantity}</span>
              <button onClick={() => updateQty(item.id, "inc")}>+</button>
            </div>
          )}

          {/* VENDOR CARD */}
          <div className="vendor-card">
            <div className="vendor-avatar">
              {vendorName.charAt(0)}
            </div>

            <div className="vendor-info">
              <h4>{vendorName}</h4>
              <p className="vendor-type">Home-style tiffin service</p>

              <div className="vendor-meta">
                <span>📍 {item.location}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ================= RIGHT ================= */}
        <div className="pdp-info-section">

          <div className="breadcrumb">
            Home / {item.cuisine} / {vendorName}
          </div>

          <h1 className="product-title">{item.name}</h1>

          <div className="restaurant-meta">
            <span>{vendorName}</span>
            <span>{item.location}</span>
          </div>

          <div className="rating-row">
            <span className="rating-badge">{item.rating} ★</span>
            <span className="time">{mealTime}</span>
          </div>

          <div className="purchase-box">
            <div className="price-row">
              <span className="price">₹{item.price}</span><br />
              <span className="price-note">
                Inclusive of all taxes
              </span>
            </div>
          </div>

          {/* ABOUT ITEM */}
          <div className="info-card">
            <h3>About this item</h3>

            <div className="info-row">
              <span>Prepared by</span>
              <strong>{vendorName}</strong>
            </div>

            <div className="info-row">
              <span>Best for</span>
              <strong>{mealTime}</strong>
            </div>

            <div className="info-row">
              <span>Cuisine</span>
              <strong>{item.cuisine}</strong>
            </div>

            <div className="info-row">
              <span>Serving</span>
              <strong>Single portion</strong>
            </div>
          </div>

          {/* WHY ORDER */}
          <div className="info-card subtle">
            <h3>Why order this?</h3>

            <div className="why-grid">
              <div>⭐ {item.rating || "New"} rated</div>
              <div>🚚 Fast delivery</div>
              <div>🍳 Freshly prepared</div>
              <div>🛡️ Hygienic kitchen</div>
            </div>
          </div>

        </div>
      </div>

      {/* ================= SUGGESTIONS ================= */}
      {suggestions.length > 0 && (
        <div className="info-card subtle">
          <h3>You may also like</h3>

          <div className="suggestion-grid">
            {suggestions.map((s) => (
              <div
                key={s.id}
                className="suggestion-card"
                onClick={() => handleSuggestItemClick(s.id)}
              >
                <img src={s.image} alt={s.name} />
                <h4>{s.name}</h4>
                <p>{s.shop_name}</p>
                <span>₹{s.price}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {toast && <div className="toast">Added to cart</div>}
    </>
  );
};

export default CardDetails;
