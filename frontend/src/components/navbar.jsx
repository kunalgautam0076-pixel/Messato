import "./Navbar.css";
import { useNavigate, useLocation } from "react-router-dom";
import { useState, useRef, useEffect, useMemo } from "react";
import { FaBoxOpen, FaShoppingCart } from "react-icons/fa";
import { CiBellOn } from "react-icons/ci";
import { useCart } from "./useCart";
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

  const unreadCount = useMemo(() => {
    if (!Array.isArray(notifications)) return 0;
    return notifications.filter(n => !n.is_read).length;
  }, [notifications]);

  /* =====================
     UI STATES
  ===================== */
  
  const [showDropdown, setShowDropdown] = useState(false);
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


  const dropdownRef = useRef(null);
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
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${coords.latitude}&lon=${coords.longitude}&format=json`
          );
          const data = await res.json();

          const addr = data.address || {};
          const formattedLocation = `${addr.neighbourhood || addr.suburb || addr.village || "Area"}, ${
            addr.city || addr.town || addr.state || ""
          }`;

          // Update UI
          setLocation(formattedLocation);
          setShowDropdown(false);

          // Save locally
          localStorage.setItem(
            "USER_LOCATION",
            JSON.stringify({
              address: formattedLocation,
              lat: coords.latitude,
              lng: coords.longitude,
            })
          );

          // Save in DB
          await fetch("http://localhost:5000/api/user/update-location", {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ location: formattedLocation }),
          });
        } catch (err) {
          alert("Unable to detect location"+err.message);
        }
      },
      () => alert("Location permission denied"),
      { enableHighAccuracy: true }
    );
  };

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


  /* =====================
     RENDER
  ===================== */
  return (
    <>
      <nav className="navbar">
        <div className="nav-logo" onClick={handleLogoClick}>
          Messato
        </div>

        <div className="search-wrapper" ref={dropdownRef}>
          <div className="location-box" onClick={() => setShowDropdown(p => !p)}>
            📍 <span>{location}</span> ▼
          </div>

          {showDropdown && (
            <div className="location-dropdown">
              <div className="detect-location" onClick={detectLocation}>
                🎯 <strong>Detect current location</strong>
              </div>
            </div>
          )}

          <input className="search-input" placeholder="Search for Tiffins" />
        </div>

        <div className="nav-actions">
          {!isLoggedIn && (
    <div className="auth-buttons">
      <button
        className="login-btn user-login"
        onClick={() => navigate("/user-login")}
      >
        User Login
      </button>

      <button
        className="login-btn vendor-login"
        onClick={() => navigate("/vendor-auth")}
      >
        Vendor Login
      </button>
    </div>
  )}
          {isLoggedIn && (
            <>
              <button
                className="nav-icon"
                onClick={() => {
                  setShowNotifications(p => !p);
                  markAllAsRead();
                }}
              >
                <CiBellOn />
                {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
              </button>

              <button className="nav-icon" onClick={() => navigate("/my-orders")}>
                <FaBoxOpen />
                {ordersCount > 0 && <span className="badge">{ordersCount}</span>}
              </button>

              <button className="nav-icon" onClick={() => navigate("/cart")}>
                <FaShoppingCart />
                {cartCount > 0 && <span className="badge">{cartCount}</span>}
              </button>
            </>
          )}

          {isLoggedIn && (
            <div className="user-menu" ref={userMenuRef}>
              <button
                className="user-initial-btn"
                onClick={() => setShowUserMenu(p => !p)}
              >
                {userInitial}
              </button>

              {showUserMenu && (
                <div className="user-dropdown">
                  <div onClick={() => navigate("/Profile")}>PROFILE</div>
                  <div onClick={() => navigate("/user-dashboard")}>
                    Dashboard
                  </div>
                  <div className="logout" onClick={handleLogout}>
                    Logout
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </nav>
{loggingOut && (
  <div className="logout-overlay">
    <div className="logout-box">
      <div className="spinner"></div>
      <p>Logging out…</p>
    </div>
  </div>
)}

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
