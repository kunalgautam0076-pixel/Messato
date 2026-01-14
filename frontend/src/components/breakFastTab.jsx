import RestaurantCard from "../components/RestaurantCard";
import breakfastRestaurants from "../data/breakfast";
import "./breakFastTab.css"

const BreakfastTab = () => {
  return (
    <div className="lunch-container">
      <h2 className="section-title">
      ORDER BREAKFAST
      </h2>
    <div className="restaurant-grid">
        {breakfastRestaurants.map((item, index) => (
          <RestaurantCard key={index} {...item} />
        ))}
      </div>
      </div>
  );
};

export default BreakfastTab;
