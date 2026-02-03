import { useEffect, useState } from "react";
import axios from "axios";
import RestaurantCard from "../components/RestaurantCard";
import FilterBar from "../components/filterbar";
import "./breakFastTab.css";

const BreakfastTab = () => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/menu/breakfast")
      .then((res) => {
         console.log("BREAKFAST DATA:", res.data);
        setData(res.data);
        setFilteredData(res.data);
      })
      .catch((err) => console.error(err));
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
            <RestaurantCard key={item.id} restaurant={item} />
          ))
        )}
      </div>
    </div>
  );
};

export default BreakfastTab;
