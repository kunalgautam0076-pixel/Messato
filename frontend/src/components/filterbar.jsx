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
    setFilters(newFilters);

    const filtered = data.filter((item) => {
      if (
        newFilters.foodType !== "all" &&
        item.foodType !== newFilters.foodType
      ) return false;

      if (item.rating < newFilters.rating) return false;
      if (newFilters.price !== 0 && item.price > newFilters.price) return false;
      if (item.distance > newFilters.distance) return false;

      return true;
    });

    setFilteredData(filtered);
    setOpen(false);
  };

  return (
    <>
      <div className="filter-bar-top">
        <button className="filter-btn icon" onClick={() => setOpen(true)}>
          <CiSliderHorizontal />
        </button>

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
