import { useState } from "react";
import FilterModal from "./filtermodel";
import "./filter.css";
import { CiSliderHorizontal } from "react-icons/ci";

const FilterBar = ({ data, setFilteredData }) => {
  const [open, setOpen] = useState(false);

  const [Filters, setFilters] = useState({
    foodType: "all",
    rating: 0,
    price: 0,
    distance: 10,
  });

  const applyFilters = (newFilters) => {
    console.log("Applied Filters:", newFilters);
  setFilters(newFilters);

  let filtered = [...data];

  // 🍃 Veg / Non-Veg
  if (newFilters.foodType !== "all") {
    filtered = filtered.filter(
      (item) => item.foodType === newFilters.foodType
    );
  }

  // ⭐ Rating
  if (newFilters.rating > 0) {
    filtered = filtered.filter(
      (item) => item.rating >= newFilters.rating
    );
  }

  // 🍽️ Cuisines (MULTI SELECT)
  if (newFilters.cuisines.length > 0) {
    filtered = filtered.filter((item) =>
      newFilters.cuisines.some((c) =>
        item.cuisine.includes(c)
      )
    );
  }

  // 🚚 Service
  if (newFilters.service) {
    filtered = filtered.filter(
      (item) => item.service.includes(newFilters.service)
    );
  }

  // 💰 Price Sorting
  if (newFilters.priceOrder === "asc") {
    filtered.sort((a, b) => a.price - b.price);
  }
  if (newFilters.priceOrder === "desc") {
    filtered.sort((a, b) => b.price - a.price);
  }

  // 📍 Distance
  filtered = filtered.filter(
    (item) => item.distance <= newFilters.distance
  );

  setFilteredData(filtered);
  setOpen(false);
};

  return (
    <>
      <div className="filter-bar-top">
        <button className="filter-btn icon" onClick={() => setOpen(true)}>
          <CiSliderHorizontal />
        </button>

        <div className="filter-bar-desktop">
    {[
      "Veg | Non-Veg",
      "Cuisines",
      "Services",
      "Rating",
      "Price",
      "By Distance",
    ].map((item) => (
      <button
        key={item}
        className="filter-btn"
        onClick={() => setOpen(true)}
      >
        {item}
      </button>
    ))}
  </div>
      </div>

      {open && (
        <FilterModal
          close={() => setOpen(false)}
          onApply={applyFilters}
        />
      )}
    </>
  );
};

export default FilterBar;
