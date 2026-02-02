import { useState } from "react";
import RestaurantCard from "../components/RestaurantCard";
import FilterBar from "../components/filterbar";
import breakfastRestaurants from "../data/breakfast";
import "./breakFastTab.css";

const BreakfastTab = () => {
  // ✅ STATE FOR FILTERED DATA
  const [filteredData, setFilteredData] = useState(breakfastRestaurants);

  return (
    <div className="lunch-container">
      <h2 className="section-title">ORDER BREAKFAST</h2>

      {/* ✅ FILTER BAR */}
      <FilterBar
        data={breakfastRestaurants}       // original data
        setFilteredData={setFilteredData} // update filtered
      />

      {/* ✅ RESTAURANT LIST */}
      <div className="restaurant-grid">
        {filteredData.length === 0 ? (
          <p>No breakfast options available</p>
        ) : (
          filteredData.map((item) => (
            <RestaurantCard key={item.id} restaurant={item} />
          ))
        )}
      </div>
    </div>
  );
};

export default BreakfastTab;
