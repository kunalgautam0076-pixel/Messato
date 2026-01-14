import { useParams, useNavigate } from "react-router-dom";
import "./CardDetails.css";
import DinnerTiffin from "../data/dinnerData";
import lunchTiffin from "../data/LunchData";
import BreakTiffin from "../data/breakfast";
import Navbar from "../components/navbar";

const CardDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
const allRestaurants = [
    ...BreakTiffin,
    ...lunchTiffin,
    ...DinnerTiffin,
  ];
const restaurant = allRestaurants.find(
    (item) => String(item.id) === id
  );
if (!restaurant) {
    return <h2>Restaurant not found</h2>;
  }
  // 🔴 If page refreshed and no state exists
  const now = new Date();
  const currentHour = now.getHours();
  const isDinner = restaurant.mealType === "dinner";
  const isDinnerClosed = isDinner && currentHour >= 14;

  const orderNow = () => {
  if (isDinnerClosed) {
    alert("❌ Dinner orders must be placed before 2:00 PM");
    return;
  }

  const cart = JSON.parse(localStorage.getItem("cart")) || [];

  const existingItem = cart.find(
    (item) => item.id === restaurant.id
  );

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ ...restaurant, quantity: 1 });
  }

  localStorage.setItem("cart", JSON.stringify(cart));

  navigate("/payment"); // ✅ go to payment page
};

  return (
<div><Navbar/>
    <div className="details-page">
        
      <div className="details-hero">
        <img src={restaurant.image} alt={restaurant.name} />

        <div className="details-info">
          <h1>{restaurant.name}</h1>
          <p>{restaurant.cuisine}</p>
          <p>{restaurant.rating} ★</p>
          <div className="price-box">{restaurant.price}</div>

          <button
            className="order-btn"
            disabled={isDinnerClosed}
            onClick={orderNow}
          >
            {isDinnerClosed ? "Dinner Orders Closed" : "Order Tiffin"}
          </button>
        </div>
      </div>
    </div>
    </div>
  );
};

export default CardDetails;