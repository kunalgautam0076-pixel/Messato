import { useEffect, useState } from "react";
import axios from "axios";
import RestaurantCard from "../components/RestaurantCard";
import FilterBar from "../components/filterbar";
import "./breakFastTab.css";

const BreakfastTab = () => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);

  useEffect(() => {
    const stored = localStorage.getItem("USER_LOCATION");

    if (!stored) {
      console.warn("No user location found");
      return;
    }

    const { lat, lng } = JSON.parse(stored);

    axios
      .get(
        `http://localhost:5000/api/menu/breakfast/nearby?lat=${lat}&lng=${lng}&radius=1`
      )
      .then((res) => {
        setData(res.data);
        setFilteredData(res.data);
      })
      .catch((err) => {
        console.error("Breakfast nearby error:", err);
      });
  }, []);

  return (
    <div className="lunch-container">
      <h2 className="section-title">ORDER BREAKFAST</h2>

      <FilterBar data={data} setFilteredData={setFilteredData} />

      <div className="restaurant-grid">
        {filteredData.length === 0 ? (
          <p>No breakfast options available</p>
        ) : (
          filteredData.map((item) => (
            <RestaurantCard
              key={item.id}
              restaurant={{ ...item, meal_time: "Breakfast" }}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default BreakfastTab;
