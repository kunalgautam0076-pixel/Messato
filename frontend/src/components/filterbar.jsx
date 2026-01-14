import { useState } from "react";
import FilterModal from "./filtermodel";
import "./filter.css";
import { CiSliderHorizontal } from "react-icons/ci";


const FilterBar = () => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="filter-bar-top">
        <button className="filter-btn icon" onClick={() => setOpen(true)}>
         <CiSliderHorizontal />
        </button>

        {["Veg | Non-Veg", "Cuisines", "Services", "Rating", "Price", "By Distance"].map(
          (item) => (
            <button key={item} className="filter-btn" onClick={() => setOpen(true)}>
              {item} 
            </button>
          )
        )}
      </div>

      {open && <FilterModal close={() => setOpen(false)} />}
    </>
  );
};

export default FilterBar;
