import { useNavigate } from "react-router-dom";
import { useCart } from "../components/useCart";
import { useState, useRef } from "react";
import "./RestaurantCard.css";

const RestaurantCard = ({ restaurant }) => {
  const navigate = useNavigate();
  const { cart, addToCart, updateQty } = useCart();

  const images = Array.isArray(restaurant.images)
    ? restaurant.images.filter(Boolean)
    : restaurant.image
    ? [restaurant.image]
    : [];

  const [index, setIndex] = useState(0);
  const hoverInterval = useRef(null);

  if (!restaurant?.id || !restaurant.name || images.length === 0) return null;

  const firstImage = images[0];
  const cartItem = cart.find((c) => c.id === restaurant.id);

  const isVeg =
    restaurant.food_type?.toLowerCase().includes("veg") &&
    !restaurant.food_type?.toLowerCase().includes("non");

  const handleMouseEnter = () => {
    if (images.length <= 1) return;
    hoverInterval.current = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, 500);
  };

  const handleMouseLeave = () => {
    clearInterval(hoverInterval.current);
    setIndex(0);
  };

  const handleAdd = (e) => {
    e.stopPropagation();
    if (!restaurant.meal_time) { alert("Meal time not selected"); return; }
    addToCart({
      id: restaurant.id,
      vendor_id: restaurant.vendor_id,
      name: restaurant.name,
      price: Number(restaurant.price || 0),
      image: firstImage,
      meal_time: restaurant.meal_time,
    });
    window.dispatchEvent(new CustomEvent("show-cart-popup", {
      detail: { name: restaurant.name, price: restaurant.price, image: firstImage },
    }));
  };

  return (
    <div
      className="restaurant-card"
      onClick={() => navigate(`/card-details/${restaurant.id}`)}
    >
      {/* IMAGE */}
      <div
        className="image-wrapper"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {images.map((img, i) => (
          <img
            key={i}
            src={img}
            alt="food"
            className={`card-img ${i === index ? "visible" : ""}`}
            draggable={false}
          />
        ))}

        {/* DARK GRADIENT OVERLAY */}
        <div className="img-overlay" />

        {/* OFFER STRIP — bottom left like Swiggy */}
        {restaurant.offer && (
          <div className="offer-strip">{restaurant.offer}</div>
        )}

        {/* ADD / QTY */}
        {!cartItem ? (
          <button className="add-cart-btn" onClick={handleAdd}>ADD</button>
        ) : (
          <div className="add-cart-btn qty-mode" onClick={(e) => e.stopPropagation()}>
            <div className="qty-inline">
              <span onClick={() => updateQty(restaurant.id, "dec")}>−</span>
              <strong>{cartItem.quantity}</strong>
              <span onClick={() => updateQty(restaurant.id, "inc")}>+</span>
            </div>
          </div>
        )}
      </div>

      {/* CARD BODY */}
      <div className="card-body">
        {/* NAME */}
        <h4 className="card-name">{restaurant.name}</h4>

        {/* RATING + MEAL TIME ROW */}
        <div className="meta-row">
          {restaurant.rating !== undefined && restaurant.rating !== null && (
            <span className="rating">
              <span className="rating-icon">⭐</span>
              {Number(restaurant.rating).toFixed(1)}
            </span>
          )}
          {restaurant.meal_time && (
            <span className="dot-sep">•</span>
          )}
          {restaurant.meal_time && (
            <span className="meal-time">{restaurant.meal_time}</span>
          )}
        </div>

        {/* CUISINE */}
        {restaurant.cuisine && (
          <p className="cuisine">{restaurant.cuisine}</p>
        )}

        {/* DESCRIPTION */}
        {restaurant.description && (
          <p className="description">{restaurant.description}</p>
        )}

        {/* FOOTER: price + veg badge */}
        <div className="card-footer">
          <span className="price">₹{Number(restaurant.price)}</span>
          {restaurant.food_type && (
            <span className={`food-badge ${isVeg ? "veg" : "nonveg"}`}>
              <span className="badge-dot" />
              {isVeg ? "Veg" : "Non-Veg"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default RestaurantCard;