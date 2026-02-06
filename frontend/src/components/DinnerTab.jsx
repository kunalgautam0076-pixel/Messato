import { useEffect, useState } from "react";
import axios from "axios";
import RestaurantCard from "../components/RestaurantCard";
import FilterBar from "../components/filterbar";
import "./breakFastTab.css";

const DinnerTab = () => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);

  /* =========================
     FETCH DINNER DATA
  ========================== */
  useEffect(() => {
    const stored = localStorage.getItem("USER_LOCATION");
    if (!stored) return;

    const { lat, lng } = JSON.parse(stored);

    axios
      .get(
        `http://localhost:5000/api/menu/dinner/nearby?lat=${lat}&lng=${lng}&radius=1`
      )
      .then((res) => {
        setData(res.data || []);
        setFilteredData(res.data || []);
      })
      .catch((err) => console.error("Dinner nearby error:", err));
  }, []);

  /* =========================
     APPLY FILTERS
  ========================== */
  const applyFilters = (filters) => {
    const hasAnyFilter =
      filters.foodType !== "all" ||
      filters.rating > 0 ||
      (filters.cuisines && filters.cuisines.length > 0) ||
      filters.priceOrder;

    // ✅ No filters → show all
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

    // Cuisines (case-insensitive)
    if (filters.cuisines.length > 0) {
      filtered = filtered.filter(
        (item) =>
          item.cuisine &&
          filters.cuisines.some(
            (c) => c.toLowerCase() === item.cuisine.toLowerCase()
          )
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
      <h2 className="section-title">ORDER DINNER TIFFIN</h2>

      <FilterBar
        data={data}
        setFilteredData={setFilteredData}
        onApply={applyFilters}
      />

      <div className="restaurant-grid">
        {filteredData.length === 0 ? (
          <p>No dinner options found</p>
        ) : (
          filteredData.map((item) => (
            <RestaurantCard
              key={item.id}
              restaurant={{ ...item, meal_time: "Dinner" }}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default DinnerTab;
