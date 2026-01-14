import RestaurantCard from "./RestaurantCard";
import "./LunchTab.css";
import LunchTiffin from "../data/LunchData";

const LunchTab = ({ onAddToCart }) => {
  return (
    <div className="lunch-container">
      <h2 className="section-title">
        Tiffin Delivery in Nagpur
      </h2>

      <div className="restaurant-grid">
        {LunchTiffin.map((restaurant) => (
          <RestaurantCard
            key={restaurant.id}
            restaurant={restaurant}
            image={restaurant.image}
            name={restaurant.name}
            cuisine={restaurant.cuisine}
            price={restaurant.price}
            rating={restaurant.rating}
            time={restaurant.time}
            onAddToCart={onAddToCart}  
          />
        ))}
      </div>
    </div>
  );
};

export default LunchTab;
