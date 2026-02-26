import { useEffect, useState } from "react";
import axios from "axios";
import RestaurantCard from "../components/RestaurantCard";
import FilterBar from "../components/filterbar";
import "./breakFastTab.css";

const LunchTab = () => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);

  const [userLocation, setUserLocation] = useState(() => {
    const stored = localStorage.getItem("USER_LOCATION");
    return stored ? JSON.parse(stored) : null;
  });

  /* =========================
     LISTEN FOR LOCATION CHANGE
  ========================== */
  useEffect(() => {
    const handleLocationChange = (e) => {
      setUserLocation(e.detail);
    };

    window.addEventListener("locationChanged", handleLocationChange);

    return () => {
      window.removeEventListener("locationChanged", handleLocationChange);
    };
  }, []);

  /* =========================
     FETCH LUNCH WHEN LOCATION CHANGES
  ========================== */
  useEffect(() => {
    if (!userLocation?.lat || !userLocation?.lng) return;

    const fetchLunch = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/menu/nearby",
          {
            params: {
              mealType: "Lunch",
              lat: userLocation.lat,
              lng: userLocation.lng,
              radius: 1,
            },
          }
        );

        setData(res.data || []);
        setFilteredData(res.data || []);
      } catch (err) {
        console.error("Lunch nearby error:", err);
      }
    };

    fetchLunch();
  }, [userLocation]);

  /* =========================
     APPLY FILTERS
  ========================== */
  const applyFilters = (filters) => {
    const hasAnyFilter =
      filters.foodType !== "all" ||
      filters.rating > 0 ||
      (filters.cuisines && filters.cuisines.length > 0) ||
      filters.priceOrder;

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

    // Cuisine
    if (filters.cuisines?.length > 0) {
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
    <div  id="lunch-tab" className="lunch-container">
      <h2 className="section-title">TIFFIN DELIVERY NEAR YOU</h2>

      <FilterBar
        data={data}
        setFilteredData={setFilteredData}
        onApply={applyFilters}
      />

      <div className="restaurant-grid">
        {filteredData.length === 0 ? (
          <div className="empty-wrapper">
            <div className="empty-state">
              <div className="empty-icon">🍱</div>
              <h3>No Lunch Available Here</h3>
              <p>
                Looks like there are no lunch tiffins within 1km of this location.
              </p>
              <span className="empty-tip">
                Try increasing the radius or change your delivery location.
              </span>
            </div>
          </div>
        ) : (
          filteredData.map((item) => (
            <RestaurantCard
              key={item.id}
              restaurant={{ ...item, meal_time: "Lunch" }}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default LunchTab;
