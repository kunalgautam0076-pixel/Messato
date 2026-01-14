import { useState } from "react";
import "./filter.css";

const FilterModal = ({ close }) => {
  const [active, setActive] = useState("veg");
  const [distance, setDistance] = useState(10);

  return (
    <div className="filter-overlay">
      <div className="filter-modal">

        {/* HEADER */}
        <div className="filter-header">
          <span className="clear">Clear All</span>
          <h2>FILTERS</h2>
          <span className="close" onClick={close}>✕</span>
        </div>

        <div className="filter-body">
          {/* LEFT MENU */}
          <div className="filter-left">
            {[
              { id: "veg", label: "Veg | Non-Veg" },
              { id: "cuisine", label: "Cuisines" },
              { id: "service", label: "Services" },
              { id: "rating", label: "Rating" },
              { id: "price", label: "Price" },
              { id: "distance", label: "By Distance" },
            ].map((f) => (
              <div
                key={f.id}
                className={`filter-item ${active === f.id ? "active" : ""}`}
                onClick={() => setActive(f.id)}
              >
                {f.label}
              </div>
            ))}
          </div>

          {/* RIGHT CONTENT */}
          <div className="filter-right">

            {active === "veg" && (
              <div className="option-row">
                <button className="chip veg">Veg</button>
                <button className="chip nonveg">Non-Veg</button>
              </div>
            )}

            {active === "rating" && (
              <div className="option-column">
                <button className="chip">Any</button>
                <button className="chip">3.5+</button>
                <button className="chip">4+</button>
                <button className="chip">4.5+</button>
              </div>
            )}

            {active === "price" && (
              <div className="option-column">
                <button className="chip">Low to High</button>
                <button className="chip">High to Low</button>
              </div>
            )}

            {active === "service" && (
              <div className="option-column">
                <button className="chip">Home Delivery</button>
                <button className="chip">Takeaway</button>
              </div>
            )}

            {active === "distance" && (
              <div className="distance-box">
                <p>Within {distance} km of your location</p>
                <input
                  type="range"
                  min="1"
                  max="50"
                  value={distance}
                  onChange={(e) => setDistance(e.target.value)}
                />
                <div className="range-labels">
                  <span>1km</span>
                  <span>50km</span>
                </div>
              </div>
            )}

          </div>
        </div>

        {/* FOOTER */}
        <div className="filter-footer">
          <button className="apply-btn">Apply</button>
        </div>
      </div>
    </div>
  );
};

export default FilterModal;
