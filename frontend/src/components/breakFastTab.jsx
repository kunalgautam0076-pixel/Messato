import { useEffect, useState } from "react";
import axios from "axios";
import RestaurantCard from "../components/RestaurantCard";
import FilterBar from "../components/filterbar";
import "./breakFastTab.css";

const BreakfastTab = () => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);

  const [userLocation, setUserLocation] = useState(() => {
    const stored = localStorage.getItem("USER_LOCATION");
    return stored ? JSON.parse(stored) : null;
  });

  /* =========================
     LOAD LOCATION ON MOUNT
  ========================== */
  // useEffect(() => {
  //   const stored = localStorage.getItem("USER_LOCATION");
  //   if (stored) {
  //     setUserLocation(JSON.parse(stored));
  //   }
  // }, []);

  /* =========================
     LISTEN FOR LOCATION CHANGE
  ========================== */
  useEffect(() => {
    const handleLocationChange = (e) => {
      setUserLocation(e.detail);
    };

    window.addEventListener("locationChanged", handleLocationChange);

    return () =>
      window.removeEventListener("locationChanged", handleLocationChange);
  }, []);

  /* =========================
     FETCH BREAKFAST
  ========================== */
  useEffect(() => {
    if (!userLocation?.lat || !userLocation?.lng) return;

    const fetchBreakfast = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/menu/nearby",
          {
            params: {
              mealType: "Breakfast",
              lat: userLocation.lat,
              lng: userLocation.lng,
              radius: 1,
            },
          }
        );

        setData(res.data || []);
        setFilteredData(res.data || []);
      } catch (err) {
        console.error("Breakfast fetch error:", err);
      }
    };

    fetchBreakfast();
  }, [userLocation]); // ✅ refetch on location change

  /* =========================
     APPLY FILTERS
  ========================== */
  const applyFilters = (filters) => {
    let filtered = [...data];

    if (filters.foodType !== "all") {
      filtered = filtered.filter(
        (item) =>
          item.food_type &&
          item.food_type.toLowerCase() ===
            (filters.foodType === "nonveg" ? "non-veg" : "veg")
      );
    }

    if (filters.rating > 0) {
      filtered = filtered.filter(
        (item) => Number(item.rating || 0) >= filters.rating
      );
    }

    if (filters.cuisines?.length > 0) {
      filtered = filtered.filter(
        (item) =>
          item.cuisine &&
          filters.cuisines.some(
            (c) => c.toLowerCase() === item.cuisine.toLowerCase()
          )
      );
    }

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

      <FilterBar
        data={data}
        setFilteredData={setFilteredData}
        onApply={applyFilters}
      />

      <div className="restaurant-grid">
        {filteredData.length === 0 ? (
          <div className="empty-wrapper">
            <div className="empty-state">
              <div className="empty-icon">🍳</div>
              <h3>No Breakfast Available Here</h3>
              <p>
                Looks like there are no breakfast tiffins within 1km of this
                location.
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
              restaurant={{ ...item, meal_time: "Breakfast" }}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default BreakfastTab;
