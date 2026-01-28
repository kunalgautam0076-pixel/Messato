import RestaurantCard from "../components/RestaurantCard";
import dinnerRestaurants from "../data/dinnerData";
import "./breakFastTab.css"; // you can rename later if you want

const DinnerTab = () => {
  return (
    <div className="lunch-container">
      <h2 className="section-title">
        ORDER DINNER TIFFIN
      </h2>

      <div className="restaurant-grid">
        {dinnerRestaurants.map((item) => (
          <RestaurantCard
            key={item.id}
            restaurant={item}
          />
        ))}
      </div>
    </div>
  );
};

export default DinnerTab;
