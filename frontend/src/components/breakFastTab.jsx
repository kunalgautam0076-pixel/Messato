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
const applyFilters = (filters) => {
  const hasAnyFilter =
    filters.foodType !== "all" ||
    filters.rating > 0 ||
    (filters.cuisines && filters.cuisines.length > 0) ||
    filters.priceOrder;

  // ✅ No filters → show all data
  if (!hasAnyFilter) {
    setFilteredData(data);
    return;
  }

  let filtered = [...data];

  // Veg / Non-Veg
  if (filters.foodType !== "all") {
    filtered = filtered.filter(
      (item) =>
        item.food_type &&
        item.food_type.toLowerCase() ===
          (filters.foodType === "nonveg" ? "non-veg" : "veg")
    );
  }

  // Rating
  if (filters.rating > 0) {
    filtered = filtered.filter(
      (item) => Number(item.rating || 0) >= filters.rating
    );
  }

  // Cuisines
  if (filters.cuisines.length > 0) {
    filtered = filtered.filter(
      (item) => item.cuisine && filters.cuisines.includes(item.cuisine)
    );
  }

  // Price sort
  if (filters.priceOrder === "asc") {
    filtered.sort((a, b) => a.price - b.price);
  }

  if (filters.priceOrder === "desc") {
    filtered.sort((a, b) => b.price - a.price);
  }

  setFilteredData(filtered);
};




  return (
    <div className="lunch-container">
      <h2 className="section-title">ORDER BREAKFAST</h2>

      <FilterBar data={data} setFilteredData={setFilteredData} onApply={applyFilters} />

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
