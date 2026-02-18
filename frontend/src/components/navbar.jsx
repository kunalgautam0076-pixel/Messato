import "./Navbar.css";
import { useNavigate, useLocation } from "react-router-dom";
import { useState, useRef, useEffect, useMemo } from "react";
import { FaBoxOpen, FaShoppingCart } from "react-icons/fa";
import { CiBellOn ,CiLocationOn} from "react-icons/ci";
 import { useCart } from "./useCart";
 import CartDrawer from "./CartDrawer";


// import { io } from "socket.io-client";

// const socket = io("http://localhost:5000", {
//   withCredentials: true,
// });

const Navbar = () => {
  const navigate = useNavigate();
  const locationPath = useLocation().pathname;

  /* =====================
     AUTH
  ===================== */
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");
  const isLoggedIn = Boolean(user);

  

  //vendor
  // const vendor = JSON.parse(localStorage.getItem("vendor"));
  // const vendorToken = localStorage.getItem("vendorToken");
  // const isVendorLoggedIn = Boolean(vendor);

  /* =====================
     CART
  ===================== */
  const { cart } = useCart();
  const cartCount = useMemo(
    () => cart.reduce((t, i) => t + i.quantity, 0),
    [cart]
  );

  /* =====================
     ORDERS
  ===================== */
  const ordersKey = user ? `orders_${user.id}` : null;
  const ordersCount = useMemo(() => {
    if (!ordersKey) return 0;
    const orders = JSON.parse(localStorage.getItem(ordersKey)) || [];
    return orders.length;
  }, [ordersKey]);

  /* =====================
     NOTIFICATIONS
  ===================== */
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
const { cartOpen, setCartOpen } = useCart();
// const [cartOpen, setCartOpen] = useState(false);

  const unreadCount = useMemo(() => {
    if (!Array.isArray(notifications)) return 0;
    return notifications.filter(n => !n.is_read).length;
  }, [notifications]);

  /* =====================
     UI STATES
  ===================== */
  const [showLocationModal, setShowLocationModal] = useState(false);
const [searchQuery, setSearchQuery] = useState("");
const [suggestions, setSuggestions] = useState([]);

//  const [ setShowDropdown] = useState(false);

  const [showUserMenu, setShowUserMenu] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [location, setLocation] = useState(() => {
  const stored = localStorage.getItem("USER_LOCATION");
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (parsed?.address) return parsed.address;
    } catch {
      console.log("Failed to parse stored location");
    }
  }

  // fallback from DB-loaded user object
  const user = JSON.parse(localStorage.getItem("user"));
  return user?.location || "Detect your location";
});


  // const dropdownRef = useRef(null);
  const userMenuRef = useRef(null);
  const notificationRef = useRef(null);

  const userInitial = user?.name?.charAt(0).toUpperCase() || "";
const handleLogoClick = () => {
    navigate(isLoggedIn ? "/user-dashboard" : "/");
  };// 
  /* =====================
     STEP 3️⃣ LOAD SAVED LOCATION (IMPORTANT)
  ===================== */
// useEffect(() => {
//   const stored = localStorage.getItem("USER_LOCATION");
//   if (stored) {
//     const parsed = JSON.parse(stored);
//     if (parsed?.address) {
//       setLocation(parsed.address);
//       return;
//     }
//   }

//   if (user?.location) {
//     setLocation(user.location);
//   }
// }, [user]);



  /* =====================
     FETCH NOTIFICATIONS
  ===================== */
  useEffect(() => {
    if (!isLoggedIn || !token) return;

    let alive = true;

    (async () => {
      try {
        const res = await fetch("http://localhost:5000/api/notifications", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (alive) setNotifications(Array.isArray(data) ? data : []);
      } catch  {
        if (alive) setNotifications([]);
      }
    })();

    return () => {
      alive = false;
    };
  }, [locationPath, isLoggedIn, token]);

  /* =====================
     SOCKET NOTIFICATIONS
  ===================== */
  // useEffect(() => {
  //   if (!user?.id) return;

  //   socket.emit("join", user.id);

  //   socket.on("new_notification", notification => {
  //     setNotifications(prev => [notification, ...prev]);
  //   });

  //   return () => {
  //     socket.off("new_notification");
  //   };
  // }, [user?.id]);

  /* =====================
     MARK ALL AS READ
  ===================== */
  const markAllAsRead = async () => {
    if (!notifications.length) return;

    await Promise.all(
      notifications
        .filter(n => !n.is_read)
        .map(n =>
          fetch(`http://localhost:5000/api/notifications/${n.id}/read`, {
            method: "PUT",
            headers: { Authorization: `Bearer ${token}` },
          })
        )
    );
  };

  /* =====================
     CLOSE ON OUTSIDE CLICK
  ===================== */
  useEffect(() => {
    const handler = e => {
      if (notificationRef.current && !notificationRef.current.contains(e.target))
        setShowNotifications(false);

      if (userMenuRef.current && !userMenuRef.current.contains(e.target))
        setShowUserMenu(false);
    };

    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* =====================
     STEP 2️⃣ DETECT LOCATION
  ===================== */
const detectLocation = () => {
  if (!navigator.geolocation) {
    alert("Geolocation not supported");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async ({ coords }) => {
      const lat = coords.latitude;
      const lng = coords.longitude;

      try {
        // 🔥 Call your backend reverse-geocode API
        const res = await fetch(
         `http://localhost:5000/api/location/reverse-geocode?lat=${lat}&lng=${lng}`
        );

        const data = await res.json();

        if (!data || !data.address) {
          alert("Unable to fetch address");
          return;
        }

        // ✅ Extract area + city (Swiggy/Zomato style)
        const area =
          data.address.suburb ||
          data.address.neighbourhood ||
          data.address.village ||
          data.address.town ||
          "";

        const city =
          data.address.city ||
          data.address.town ||
          data.address.state_district ||
          "";

        const address = `${area || "Area"}, ${city}`;

        setLocation(address);

        const locationData = {
          address,
          lat,
          lng,
        };

        // ✅ Save in localStorage
        localStorage.setItem("USER_LOCATION", JSON.stringify(locationData));

        // ✅ Notify whole app
        window.dispatchEvent(
          new CustomEvent("locationChanged", { detail: locationData })
        );

        setShowLocationModal(false);

      } catch (err) {
        console.error(err);
        alert("Location fetch failed");
      }
    },
    () => alert("Location permission denied"),
    { enableHighAccuracy: true }
  );
};





const searchAddress = async (query) => {
  if (!query.trim()) {
    setSuggestions([]);
    return;
  }

  try {
    const res = await fetch(
      `http://localhost:5000/api/location/search-location?q=${encodeURIComponent(query)}`
    );

    const data = await res.json();

    const formatted = data.map((item) => ({
      display_name: item.display_name,
      lat: item.lat,
      lng: item.lon,
    }));

    setSuggestions(formatted);

  } catch (err) {
    console.error("Search failed", err);
    setSuggestions([]);
  }
};

const handleSelectAddress = (place) => {
  const locationData = {
    address: place.display_name,
    lat: Number(place.lat),
    lng: Number(place.lng),
  };

  // ✅ update UI
  setLocation(place.display_name);
  setSuggestions([]);

  // ✅ store in localStorage
  localStorage.setItem("USER_LOCATION", JSON.stringify(locationData));

  // ✅ notify whole app (important for Messato nearby reload)
  window.dispatchEvent(
    new CustomEvent("locationChanged", { detail: locationData })
  );

  setShowLocationModal(false);
};



useEffect(() => {
  const delay = setTimeout(() => {
    if (searchQuery) {
      searchAddress(searchQuery);
    }
  }, 400);

  return () => clearTimeout(delay);
}, [searchQuery]);

  /* =====================
     LOGOUT
  ===================== */
const handleLogout = () => {
  const confirmLogout = window.confirm("Are you sure you want to logout?");

  if (!confirmLogout) return;

  setLoggingOut(true);

  // simulate logout processing (UX polish)
  setTimeout(() => {
    localStorage.clear();
    setLoggingOut(false);
    navigate("/", { replace: true });
  }, 1200);
};
// useEffect(() => {
//   const handler = () => setCartOpen(true);

//   window.addEventListener("cart-updated", handler);
//   return () => window.removeEventListener("cart-updated", handler);
// }, []);


  /* =====================
     RENDER
  ===================== */
return (
  <>
    <nav className="navbar">

      {/* ================= LEFT ================= */}
      <div className="nav-left">

        <div className="nav-logo" onClick={handleLogoClick}>
          Messato
        </div>

        <div
          className="delivery-section"
          onClick={() => setShowLocationModal(true)}
        >
          <span className="delivery-label">Delivery to</span>
          <div className="delivery-address">
            <span className="location-text">{location}</span>
            <span className="arrow">▼</span>
          </div>
        </div>

      </div>


      {/* ================= CENTER ================= */}
      <div className="nav-center">
        <div className="search-bar">
          <input
            className="search-input-main"
            placeholder="Search for Tiffins"
          />
        </div>
      </div>


      {/* ================= RIGHT ================= */}
      <div className="nav-right">

        {!isLoggedIn && (
          <button
            className="login-btn user-login"
            onClick={() => navigate("/user-login")}
          >
            Login
          </button>
        )}

        {isLoggedIn && (
          <div className="nav-icons-wrapper">

            <button
              className={`nav-icon ${showNotifications ? "active" : ""}`}
              onClick={() => {
                setShowNotifications(p => !p);
                markAllAsRead();
              }}
            >
              <CiBellOn />
              {unreadCount > 0 && (
                <span className="badge">{unreadCount}</span>
              )}
            </button>

            <button
              className="nav-icon"
              onClick={() => navigate("/my-orders")}
            >
              <FaBoxOpen />
              {ordersCount > 0 && (
                <span className="badge">{ordersCount}</span>
              )}
            </button>

            <button
              className="nav-icon"
              onClick={() => setCartOpen(true)}
               
            >
              <FaShoppingCart />
              
              
              {cartCount > 0 && (
                <span className="badge">{cartCount}</span>
              )}
            </button>
         <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />

            <div className="user-menu" ref={userMenuRef}>
              <button
                className="user-initial-btn"
                onClick={() => setShowUserMenu(p => !p)}
              >
                {userInitial}
              </button>

              {showUserMenu && (
                <div className="user-dropdown">
                  <div onClick={() => navigate("/Profile")}>Profile</div>
                  <div onClick={() => navigate("/user-dashboard")}>
                    Dashboard
                  </div>
                  <div className="logout" onClick={handleLogout}>
                    Logout
                  </div>
                </div>
              )}
            </div>

          </div>
        )}

      </div>
    </nav>


    {/* ================= LOCATION MODAL ================= */}
    {showLocationModal && (
      <div className="location-overlay">
        <div className="location-modal">

          <div className="modal-header">
            <h3>Change Location</h3>
            <span onClick={() => setShowLocationModal(false)}>✕</span>
          </div>

          <div className="location-top">
            <button className="detect-btn" onClick={detectLocation}>
              Detect my location
            </button>

            <div className="or-divider">OR</div>

            <input
              type="text"
              placeholder="Search area..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>

          {suggestions.length > 0 && (
            <div className="suggestion-list">
              {suggestions.map((item) => (
  <div
    key={`${item.lat}-${item.lng}`}
    className="suggestion-item"
    onClick={() => handleSelectAddress(item)}
  >
    <div className="location-icon">
      <CiLocationOn />
    </div>

    <div>
      <strong>
        {item.display_name.split(",")[0]}
      </strong>
      <p>{item.display_name}</p>
    </div>
  </div>
))}

            </div>
          )}

        </div>
      </div>
    )}


    {/* ================= LOGOUT LOADER ================= */}
    {loggingOut && (
      <div className="logout-overlay">
        <div className="logout-box">
          <div className="spinner"></div>
          <p>Logging out…</p>
        </div>
      </div>
    )}


    {/* ================= NOTIFICATIONS ================= */}
    {showNotifications && (
      <div className="notification-float" ref={notificationRef}>
        <div className="notification-header">Notifications</div>

        {!notifications.length ? (
          <p className="empty">No notifications</p>
        ) : (
          notifications.map(n => (
            <div
              key={n.id}
              className={`notification-item ${n.is_read ? "" : "unread"}`}
            >
              <p>{n.message}</p>
            </div>
          ))
        )}
      </div>
    )}
  </>
);


};

export default Navbar;
