import "./Navbar.css";
import { useNavigate, useLocation } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import { FaBoxOpen, FaShoppingCart } from "react-icons/fa";
import { useCart } from "./useCart"; // ✅ IMPORTANT

const Navbar = () => {
  const navigate = useNavigate();
  const locationPath = useLocation().pathname;

  /* =====================
     AUTH
  ===================== */
  const user = JSON.parse(localStorage.getItem("user"));
  const isLoggedIn = !!user;

  /* =====================
     CART (FROM CONTEXT ✅)
  ===================== */
  const { cart } = useCart();
  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  /* =====================
     ORDERS (KEEP AS IS)
  ===================== */
  const ordersKey = user ? `orders_${user.id}` : null;
  const [ordersCount, setOrdersCount] = useState(0);

  /* =====================
     UI STATES
  ===================== */
  const [showDropdown, setShowDropdown] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [location, setLocation] = useState("Nagpur Junction, Nagpur");

  const dropdownRef = useRef(null);
  const userMenuRef = useRef(null);
  const watchIdRef = useRef(null);
const userInitial = user?.name
  ? user.name.charAt(0).toUpperCase()
  : "";
  /* =====================
     SYNC ORDERS ONLY
  ===================== */
  useEffect(() => {
    if (ordersKey) {
      const orders = JSON.parse(localStorage.getItem(ordersKey)) || [];
      setOrdersCount(orders.length);
    } else {
      setOrdersCount(0);
    }
  }, [ordersKey, locationPath]);

  /* =====================
     LOGO CLICK
  ===================== */
  const handleLogoClick = () => {
    navigate(isLoggedIn ? "/user-dashboard" : "/");
  };

  /* =====================
     LOCATION
  ===================== */
  const toggleDropdown = () => setShowDropdown((p) => !p);

  const detectLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation not supported");
      return;
    }

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      async ({ coords }) => {
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${coords.latitude}&lon=${coords.longitude}&format=json`
          );
          const data = await res.json();

          const { neighbourhood, suburb, city, town, village } =
            data.address || {};

          const area =
            neighbourhood || suburb || town || village || "Unknown Area";
          const cityName = city || town || village || "";

          setLocation(`${area}, ${cityName}`);
          setShowDropdown(false);
        } catch {
          console.error("Location fetch failed");
        }
      },
      () => alert("Location permission denied"),
      { enableHighAccuracy: true }
    );
  };

  /* =====================
     CLEANUP GEO WATCH
  ===================== */
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  /* =====================
     LOGOUT
  ===================== */
  const handleLogout = async () => {
    try {
      await fetch("http://localhost:5000/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch {
      console.warn("Backend logout failed");
    } finally {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      navigate("/user-login", { replace: true });
    }
  };

  /* =====================
     RENDER
  ===================== */
  return (
    <nav className="navbar">
      {/* LOGO */}
      <div className="nav-logo" onClick={handleLogoClick}>
        Messato
      </div>

      {/* SEARCH + LOCATION */}
      <div className="search-wrapper" ref={dropdownRef}>
        <div className="location-box" onClick={toggleDropdown}>
          📍 <span>{location}</span> ▼
        </div>

        {showDropdown && (
          <div className="location-dropdown">
            <div className="detect-location" onClick={detectLocation}>
              🎯 <strong>Detect current location</strong>
              <span>Using GPS</span>
            </div>
          </div>
        )}

        <input
          type="text"
          className="search-input"
          placeholder="Search for Tiffins"
        />
      </div>

      {/* ACTIONS */}
      <div className="nav-actions">
        {isLoggedIn && (  
          <>
            <button
              className={`nav-icon ${
                locationPath === "/my-orders" ? "active" : ""
              }`}
              onClick={() => navigate("/my-orders")}
            >
              <FaBoxOpen />
              {ordersCount > 0 && (
                <span className="badge">{ordersCount}</span>
              )}
            </button>

            <button
              className={`nav-icon ${
                locationPath === "/cart" ? "active" : ""
              }`}
              onClick={() => navigate("/cart")}
            >
              <FaShoppingCart />
              {cartCount > 0 && (
                <span className="badge">{cartCount}</span>
              )}
            </button>
          </>
        )}

        {!isLoggedIn ? (
          <>
            <button onClick={() => navigate("/user-login")}>Login</button>
            <button
              onClick={() => navigate("/vendor-auth")}
              className="vendor-btn"
            >
              Vendor
            </button>
          </>
        ) : (
          <div className="user-menu" ref={userMenuRef}>
      <button
  className="user-initial-btn"
  onClick={() => setShowUserMenu((p) => !p)}
>
  {userInitial}
</button>

            {showUserMenu && (
              <div className="user-dropdown">
                <div onClick={() => navigate("/Profile")}>PROFILE</div>
                <div onClick={() => navigate("/user-dashboard")}>
                  Dashboard
                </div>
                <div onClick={handleLogout} className="logout">
                  Logout
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
