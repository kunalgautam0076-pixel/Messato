import { useEffect, useState } from "react";
import axios from "axios";
import RestaurantCard from "../components/RestaurantCard";
import FilterBar from "../components/filterbar";
import "./breakFastTab.css";

const DinnerTab = () => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/menu/dinner")
      .then((res) => {
        setData(res.data);
        setFilteredData(res.data);
      })
      .catch((err) => console.error("Dinner fetch error:", err));
  }, []);

  return (
    <div className="lunch-container">
      <h2 className="section-title">ORDER DINNER TIFFIN</h2>

      <FilterBar data={data} setFilteredData={setFilteredData} />

      <div className="restaurant-grid">
        {filteredData.length === 0 ? (
          <p>No dinner options found</p>
        ) : (
          filteredData.map((item) => (
            <RestaurantCard key={item.id} restaurant={item} mealTime="Dinner" />
          ))
        )}
      </div>
    </div>
  );
};

export default DinnerTab;
