import "./Navbar.css";
import { useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";

const Navbar = () => {
  const navigate = useNavigate();
   const [showDropdown, setShowDropdown] = useState(false);
  const [location, setLocation] = useState("Nagpur Junction, Nagpur");
  const dropdownRef = useRef(null);

  const toggleDropdown = () => {
    setShowDropdown((prev) => !prev);
  };
  const detectLocation = () => {
  if (!navigator.geolocation) {
    alert("Geolocation not supported");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`,
          {
            headers: {
              "Accept": "application/json"
            }
          }
        );

        const data = await response.json();

        // ✅ SAFE CHECK
        if (!data || !data.address) {
          setLocation("Location unavailable");
          setShowDropdown(false);
          return;
        }

        const {
          city,
          town,
          village,
          suburb,
          county,
          state
        } = data.address;

        const place = city || town || village || suburb || county || "Unknown";

        setLocation(`${place}, ${state || ""}`);
        setShowDropdown(false);
      } catch (err) {
        console.error(err);
        alert("Unable to fetch address");
      }
    },
    () => alert("Location permission denied")
  );
};
const handleLogoClick = () => {
  const user = JSON.parse(localStorage.getItem("user"));

  if (user) {
    navigate("/user-dashboard");   // after login
  } else {
    navigate("/");                 // landing page
  }
};

useEffect(() => {
  const handleClickOutside = (e) => {
    if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
      setShowDropdown(false);
    }
  };

  document.addEventListener("mousedown", handleClickOutside);
  return () => {
    document.removeEventListener("mousedown", handleClickOutside);
  };
}, []);

  return (
    
    <nav className="navbar">
      {/* Logo */}
      <div className="nav-logo" onClick={handleLogoClick}>
        Messato
      </div>

      {/* Search + Location */}
      <div className="search-wrapper" ref={dropdownRef}>
        {/* Location */}
        <div className="location-box" onClick={toggleDropdown}>
          📍 <span>{location}</span> ▼
        </div>

        {/* Dropdown */}
        {showDropdown && (
          <div className="location-dropdown">
            <div className="detect-location" onClick={detectLocation}>
              🎯 <strong>Detect current location</strong>
              <span>Using GPS</span>
            </div>
          </div>
        )}

        {/* Search */}
        <input
          type="text"
          className="search-input"
          placeholder="Search for Tiffins"
        />
      </div>

      {/* Actions */}
      <div className="nav-actions">
        <button onClick={() => navigate("/user-login")}>User</button>
        <button
          onClick={() => navigate("/vendor-auth")}
          className="vendor-btn"
        >
          Vendor
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
