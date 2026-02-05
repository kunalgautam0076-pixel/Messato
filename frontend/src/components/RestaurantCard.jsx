// import { useNavigate } from "react-router-dom";
// import { useCart } from "../components/useCart";
// import { useState } from "react";
// import "./RestaurantCard.css";

// const RestaurantCard = ({ restaurant }) => {
//   const navigate = useNavigate();
//   const { cart, addToCart, updateQty } = useCart();
//   const [toast, setToast] = useState(false);

//   if (!restaurant?.id || !restaurant.name || !restaurant.image) return null;

//   const cartItem = cart.find((c) => c.id === restaurant.id);

//  const handleAdd = (e) => {
//   e.stopPropagation();

//   addToCart({
//     id: restaurant.id,
//     vendor_id: restaurant.vendor_id,
//     name: restaurant.name,
//     price: Number(restaurant.price || 0),
//     image: restaurant.image,
//     meal_time: restaurant.meal_time,
//   });

//   // 🔔 Notify Navbar
//   window.dispatchEvent(new Event("cart-updated"));

//   setToast(true);
//   setTimeout(() => setToast(false), 1500);
// };


//   return (
//     <div
//       className="restaurant-card"
//       onClick={() => navigate(`/card-details/${restaurant.id}`)}
//     >
//       {/* IMAGE */}
//       <div className="image-wrapper">
//         <img src={restaurant.image} alt={restaurant.name} />

//         {/* ADD / QTY */}
//         {!cartItem ? (
//           <button className="add-cart-btn" onClick={handleAdd}>
//             + Add
//           </button>
//         ) : (
//           <div
//             className="add-cart-btn qty-mode"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <div className="qty-inline">
//            <span
//   onClick={() => {
//     updateQty(restaurant.id, "dec");
//     window.dispatchEvent(new Event("cart-updated"));
//   }}
// >
//   −
// </span>

// <strong>{cartItem.quantity}</strong>

// <span
//   onClick={() => {
//     updateQty(restaurant.id, "inc");
//     window.dispatchEvent(new Event("cart-updated"));
//   }}
// >
//   +
// </span>

//             </div>
//           </div>
//         )}
//       </div>

//       {/* TOAST */}
//       {toast && <div className="toast">✅ Added to cart</div>}

//       {/* BODY */}
//       <div className="card-body">
//         <div className="card-header">
//           <h4>{restaurant.name}</h4>
//           {restaurant.rating && (
//             <span className="rating">{restaurant.rating} ★</span>
//           )}
//         </div>

//         {restaurant.cuisine && (
//           <p className="cuisine">{restaurant.cuisine}</p>
//         )}

//         <div className="card-footer">
//           <span>₹{Number(restaurant.price)}</span>
//           {restaurant.time && <span>{restaurant.time}</span>}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default RestaurantCard;
import { useNavigate } from "react-router-dom";
import { useCart } from "../components/useCart";
import { useState } from "react";
import "./RestaurantCard.css";

/**
 * restaurant → menu item data
 * mealTime   → "Breakfast" | "Lunch" | "Dinner"
 */
const RestaurantCard = ({ restaurant, mealTime }) => {
  const navigate = useNavigate();
  const { cart, addToCart, updateQty } = useCart();
  const [toast, setToast] = useState(false);

  if (!restaurant?.id || !restaurant.name || !restaurant.image) return null;

  const cartItem = cart.find((c) => c.id === restaurant.id);

  const handleAdd = (e) => {
    e.stopPropagation();

    // 🛑 Safety check
    if (!mealTime) {
      alert("Meal time not selected");
      return;
    }

    addToCart({
      id: restaurant.id,
      vendor_id: restaurant.vendor_id,
      name: restaurant.name,
      price: Number(restaurant.price || 0),
      image: restaurant.image,
      meal_time: mealTime, // ✅ FIXED (comes from tab)
    });

    window.dispatchEvent(new Event("cart-updated"));

    setToast(true);
    setTimeout(() => setToast(false), 1500);
  };

  return (
    <div
      className="restaurant-card"
      onClick={() => navigate(`/card-details/${restaurant.id}`)}
    >
      {/* IMAGE */}
      <div className="image-wrapper">
        <img src={restaurant.image} alt={restaurant.name} />

        {!cartItem ? (
          <button className="add-cart-btn" onClick={handleAdd}>
            + Add
          </button>
        ) : (
          <div
            className="add-cart-btn qty-mode"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="qty-inline">
              <span
                onClick={() => {
                  updateQty(restaurant.id, "dec");
                  window.dispatchEvent(new Event("cart-updated"));
                }}
              >
                −
              </span>

              <strong>{cartItem.quantity}</strong>

              <span
                onClick={() => {
                  updateQty(restaurant.id, "inc");
                  window.dispatchEvent(new Event("cart-updated"));
                }}
              >
                +
              </span>
            </div>
          </div>
        )}
      </div>

      {toast && <div className="toast">✅ Added to cart</div>}

      {/* BODY */}
      <div className="card-body">
        <div className="card-header">
          <h4>{restaurant.name}</h4>
          {restaurant.rating && (
            <span className="rating">{restaurant.rating} ★</span>
          )}
        </div>

        {restaurant.cuisine && (
          <p className="cuisine">{restaurant.cuisine}</p>
        )}

        <div className="card-footer">
          <span>₹{Number(restaurant.price)}</span>
          {restaurant.time && <span>{restaurant.time}</span>}
        </div>
      </div>
    </div>
  );
};

export default RestaurantCard;

