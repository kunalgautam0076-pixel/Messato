import { useEffect, useState } from "react";
import axios from "axios";
import RestaurantCard from "../components/RestaurantCard";
import FilterBar from "../components/filterbar";
import "./LunchTab.css";

const LunchTab = ({ onAddToCart }) => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/menu/lunch")
      .then((res) => {
        setData(res.data);
        setFilteredData(res.data);
      })
      .catch((err) => console.error("Lunch fetch error:", err));
  }, []);

  return (
    <div className="lunch-container">
      <h2 className="section-title">Tiffin Delivery in Nagpur</h2>

      <FilterBar data={data} setFilteredData={setFilteredData} />

      <div className="restaurant-grid">
        {filteredData.length === 0 ? (
          <p>No lunch options found</p>
        ) : (
          filteredData.map((restaurant) => (
            <RestaurantCard
              key={restaurant.id}
              restaurant={restaurant}
              mealTime="Lunch"
              onAddToCart={onAddToCart}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default LunchTab;
