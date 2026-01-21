import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useCart } from "../components/useCart";
import "./CardDetails.css";

import DinnerTiffin from "../data/dinnerData";
import LunchTiffin from "../data/LunchData";
import BreakTiffin from "../data/breakfast";
import Navbar from "../components/navbar";

const CardDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, cart } = useCart();
  const [toast, setToast] = useState(false);

  const allRestaurants = [
    ...BreakTiffin,
    ...LunchTiffin,
    ...DinnerTiffin,
  ];

  const restaurant = allRestaurants.find(
    (item) => String(item.id) === id
  );

  if (!restaurant) return <h2>Restaurant not found</h2>;

  const cartItem = cart.find(
    (item) => item.id === restaurant.id
  );

  /* =====================
     ADD TO CART (FIXED)
  ===================== */
  const handleAddToCart = (e, item, redirect = false) => {
    e.stopPropagation();

    // 🔒 HARD GUARD (IMPORTANT)
    if (!item.vendor_id) {
      alert("Vendor not configured for this item");
      return;
    }

    addToCart({
      id: item.id,
      vendor_id: Number(item.vendor_id), // ✅ force number
      name: item.name,
      price: Number(item.price || 0),
      image: item.image,
    });

    setToast(true);
    setTimeout(() => setToast(false), 2000);

    if (redirect) {
      navigate("/cart"); // ✅ correct route
    }
  };

  const otherTiffins = allRestaurants.filter(
    (item) =>
      item.vendor === restaurant.vendor &&
      item.id !== restaurant.id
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

            {!cartItem ? (
              <button
                className="add-cart-btn"
                onClick={(e) =>
                  handleAddToCart(e, restaurant)
                }
              >
                ADD TO CART
              </button>
            ) : (
              <div className="add-cart-btn qty-mode">
                Added ✔
              </div>
            
            )}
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
                  onClick={() =>
                    navigate(`/card-details/${item.id}`)
                  }
                >
                  <img src={item.image} alt={item.name} />

                  <div className="other-info">
                    <h4>{item.name}</h4>
                    <p>₹{item.price}</p>

                    <button
                      className="add-cart-small"
                      onClick={(e) =>
                        handleAddToCart(e, item, true)
                      }
                    >
                      ADD TO CART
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
