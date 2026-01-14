import { useNavigate } from "react-router-dom";
import "./RestaurantCard.css";

const RestaurantCard = ({
  restaurant,
  image,
  name,
  cuisine,
  price,
  rating,
  time,
  onAddToCart, // ✅ FIX: receive the prop
}) => {
  const navigate = useNavigate();

  // ✅ fallback logic
  const data = restaurant || {
    image,
    name,
    cuisine,
    price,
    rating,
    time,
  };

  // 🛡 safety guard
  if (!data || !data.name || !data.image) return null;

  return (
    <div
      className="restaurant-card"
      onClick={() =>
        restaurant?.id &&
        navigate(`/card-details/${restaurant.id}`)
      }
    >
      <div className="image-wrapper">
        <img src={data.image} alt={data.name} />

        {/* 🔥 ADD TO CART BUTTON */}
        <button
          className="add-cart-btn"
          onClick={(e) => {
            e.stopPropagation(); // prevent card click
            onAddToCart?.(restaurant || data);
          }}
        >
          + Add
        </button>
      </div>

      <div className="card-body">
        <div className="card-header">
          <h4>{data.name}</h4>
          {data.rating && (
            <span className="rating">{data.rating} ★</span>
          )}
        </div>

        {data.cuisine && (
          <p className="cuisine">{data.cuisine}</p>
        )}

        <div className="card-footer">
          {data.price && <span>₹{data.price}</span>}
          {data.time && <span>{data.time}</span>}
        </div>
      </div>
    </div>
  );
};

export default RestaurantCard;
