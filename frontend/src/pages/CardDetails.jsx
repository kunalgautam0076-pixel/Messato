import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";

import { useCart } from "../components/useCart";
import "./CardDetails.css";
import DinnerTiffin from "../data/dinnerData";
import lunchTiffin from "../data/LunchData";
import BreakTiffin from "../data/breakfast";
import Navbar from "../components/navbar";

const CardDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart(); 
  const [toast, setToast] = useState(false);

  const allRestaurants = [
    ...BreakTiffin,
    ...lunchTiffin,
    ...DinnerTiffin,
  ];

  const restaurant = allRestaurants.find(
    (item) => String(item.id) === id
  );

  if (!restaurant) return <h2>Restaurant not found</h2>;

  // ✅ HANDLE ADD TO CART
  const handleAddToCart = (item, redirect = false) => {
    addToCart({
  id: restaurant.id,
  name: restaurant.name,
  price: restaurant.price,
  image: restaurant.image,
  quantity: 1,
});; // context handles everything

    setToast(true);
    setTimeout(() => setToast(false), 2000);

    if (redirect) {
      setTimeout(() => navigate("/cart"), 300);
    }
  };
 

  // other tiffins
  const otherTiffins = allRestaurants.filter(
    (item) =>
      item.vendor === restaurant.vendor && item.id !== restaurant.id
  );

  return (
    <>
      <Navbar />

      <div className="details-page">
        {/* HERO */}
        <div className="details-hero">
          <img src={restaurant.image} alt={restaurant.name} />

          <div className="details-info">
            <h1>{restaurant.name}</h1>
            <p className="cuisine">{restaurant.cuisine}</p>
            <p className="rating">{restaurant.rating} ★</p>
            <div className="price-box">₹{restaurant.price}</div>

            <button
              className="primary-btn"
              onClick={() => handleAddToCart(restaurant, true)}
            >
              + Add to Cart
            </button>
          </div>
        </div>

        {/* TOAST */}
        {toast && <div className="toast">✅ Added to cart</div>}

        {/* MENU */}
        <section className="menu-section">
          <h2>What’s Included</h2>
          <div className="menu-grid">
            {restaurant.menu?.map((item, index) => (
              <div key={index} className="menu-item">
                🍽️ {item}
              </div>
            ))}
          </div>
        </section>

        {/* OTHER TIFFINS */}
        {otherTiffins.length > 0 && (
          <section className="other-section">
            <h2>Other Tiffins from this Kitchen</h2>

            <div className="other-grid">
              {otherTiffins.map((item) => (
                <div
                  key={item.id}
                  className="other-card"
                  onClick={() => navigate(`/card-details/${item.id}`)}
                >
                  <img src={item.image} alt={item.name} />

                  <div className="other-info">
                    <h4>{item.name}</h4>
                    <p>₹{item.price}</p>

                    <button
                      className="add-cart-small"
                     onClick={() => handleAddToCart(restaurant, true)}
                    >
                      + Add
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
};

export default CardDetails;
