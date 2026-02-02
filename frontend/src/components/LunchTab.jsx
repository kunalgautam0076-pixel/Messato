import { useState } from "react";
import RestaurantCard from "./RestaurantCard";
import FilterBar from "../components/filterbar";
import LunchTiffin from "../data/LunchData";
import "./LunchTab.css";

const LunchTab = ({ onAddToCart }) => {
  // ✅ FILTERED STATE
  const [filteredData, setFilteredData] = useState(LunchTiffin);

  return (
    <div className="lunch-container">
      <h2 className="section-title">Tiffin Delivery in Nagpur</h2>

      {/* ✅ FILTER BAR */}
      <FilterBar
        data={LunchTiffin}
        setFilteredData={setFilteredData}
      />

      {/* ✅ RESTAURANT LIST */}
      <div className="restaurant-grid">
        {filteredData.length === 0 ? (
          <p>No lunch options found</p>
        ) : (
          filteredData.map((restaurant) => (
            <RestaurantCard
              key={restaurant.id}
              restaurant={restaurant}
              onAddToCart={onAddToCart}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default LunchTab;
