import { useState } from "react";
import RestaurantCard from "../components/RestaurantCard";
import FilterBar from "../components/filterbar";
import dinnerRestaurants from "../data/dinnerData";
import "./breakFastTab.css";

const DinnerTab = () => {
  // ✅ FILTERED STATE
  const [filteredData, setFilteredData] = useState(dinnerRestaurants);

  return (
    <div className="lunch-container">
      <h2 className="section-title">ORDER DINNER TIFFIN</h2>

      {/* ✅ FILTER BAR */}
      <FilterBar
        data={dinnerRestaurants}
        setFilteredData={setFilteredData}
      />

      {/* ✅ RESTAURANT LIST */}
      <div className="restaurant-grid">
        {filteredData.length === 0 ? (
          <p>No dinner options found</p>
        ) : (
          filteredData.map((item) => (
            <RestaurantCard key={item.id} restaurant={item} />
          ))
        )}
      </div>
    </div>
  );
};

export default DinnerTab;
