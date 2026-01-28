import { useState } from "react";
import FilterModal from "./filtermodel";
import "./filter.css";
import { CiSliderHorizontal } from "react-icons/ci";

const FilterBar = ({ data, setFilteredData }) => {
  const [open, setOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState("veg");

  const applyFilters = (newFilters) => {
    let filtered = [...data];

    if (newFilters.foodType !== "all") {
      filtered = filtered.filter(
        (item) => item.foodType === newFilters.foodType
      );
    }

    if (newFilters.rating > 0) {
      filtered = filtered.filter(
        (item) => item.rating >= newFilters.rating
      );
    }

    if (newFilters.cuisines?.length > 0) {
      filtered = filtered.filter((item) =>
        newFilters.cuisines.some((c) =>
          item.cuisine.includes(c)
        )
      );
    }

    if (newFilters.service) {
      filtered = filtered.filter((item) =>
        item.service.includes(newFilters.service)
      );
    }

    if (newFilters.priceOrder === "asc") {
      filtered.sort((a, b) => a.price - b.price);
    }

    if (newFilters.priceOrder === "desc") {
      filtered.sort((a, b) => b.price - a.price);
    }

    filtered = filtered.filter(
      (item) => item.distance <= newFilters.distance
    );

    setFilteredData(filtered);
    setOpen(false);
  };

  const filtersUI = [
    { label: "Veg | Non-Veg", id: "veg" },
    { label: "Cuisines", id: "cuisines" },
    { label: "Services", id: "service" },
    { label: "Rating", id: "rating" },
    { label: "Price", id: "price" },
    { label: "By Distance", id: "distance" },
  ];

  return (
    <>
      <div className="filter-bar-top">
        {/* Mobile icon */}
        <button
          className="filter-btn icon"
          onClick={() => {
            setActiveFilter("veg");
            setOpen(true);
          }}
        >
          <CiSliderHorizontal />
        </button>

        {/* Desktop buttons */}
        <div className="filter-bar-desktop">
          {filtersUI.map((f) => (
            <button
              key={f.id}
              className="filter-btn"
              onClick={() => {
                console.log("Clicked filter:", f.id); // 🔍 DEBUG
                setActiveFilter(f.id);
                setOpen(true);
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {open && (
        <FilterModal
       
          close={() => setOpen(false)}
          onApply={applyFilters}
          defaultActive={activeFilter} // ✅ THIS IS CRITICAL
        />
      )}
    </>
  );
};

export default FilterBar;
