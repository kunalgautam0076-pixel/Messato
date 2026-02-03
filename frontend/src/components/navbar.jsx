
import "./Navbar.css";
import { useNavigate, useLocation } from "react-router-dom";
import { useState, useRef, useEffect, useMemo } from "react";
import { FaBoxOpen, FaShoppingCart } from "react-icons/fa";
import { CiBellOn } from "react-icons/ci";
import { useCart } from "./useCart";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000", {
  withCredentials: true,
});
const Navbar = () => {
  const navigate = useNavigate();
  const locationPath = useLocation().pathname;

  /* =====================
     AUTH
  ===================== */
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");
  const isLoggedIn = Boolean(user);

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
  const [location, setLocation] = useState("Nagpur Junction, Nagpur");

  const dropdownRef = useRef(null);
  const userMenuRef = useRef(null);
  const notificationRef = useRef(null);
  const watchIdRef = useRef(null);

  const userInitial = user?.name?.charAt(0).toUpperCase() || "";

  /* =====================
     FETCH NOTIFICATIONS (FIXED)
  ===================== */
  useEffect(() => {
    if (!isLoggedIn || !token) {
      // setNotifications([]);
      return;
    }

    let alive = true;

    (async () => {
      try {
        const res = await fetch("http://localhost:5000/api/notifications", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await res.json();

        if (alive) {
          setNotifications(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Notification fetch failed", err);
        if (alive) setNotifications([]);
      }
    })();

    return () => {
      alive = false;
    };
  }, [locationPath, isLoggedIn, token]);
useEffect(() => {
    if (!user?.id) return;

    // join user room
    socket.emit("join", user.id);

    // listen for real-time notifications
    socket.on("new_notification", (notification) => {
      console.log("🔔 Real-time notification:", notification);
      setNotifications(prev => [notification, ...prev]);
    });

    return () => {
      socket.off("new_notification");
    };
  }, [user?.id]);
  /* =====================
     MARK ALL AS READ (SAFE)
  ===================== */
  const markAllAsRead = async () => {
    if (!Array.isArray(notifications) || notifications.length === 0) return;

    try {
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
    } catch (err) {
      console.error("Mark read failed", err);
    }
  };

  /* =====================
     OUTSIDE CLICK CLOSE
  ===================== */
  useEffect(() => {
    const handler = (e) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(e.target)
      ) {
        setShowNotifications(false);
      }

      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(e.target)
      ) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* =====================
     LOCATION
  ===================== */
  const detectLocation = () => {
    if (!navigator.geolocation) return alert("Geolocation not supported");

    if (watchIdRef.current) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      async ({ coords }) => {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${coords.latitude}&lon=${coords.longitude}&format=json`
        );
        const data = await res.json();

        const { neighbourhood, suburb, city, town, village } =
          data.address || {};

        setLocation(
          `${neighbourhood || suburb || town || village || "Area"}, ${
            city || town || village || ""
          }`
        );
        setShowDropdown(false);
      },
      () => alert("Location permission denied"),
      { enableHighAccuracy: true }
    );
  };
const handleNotificationClick = async (notification) => {
  try {
    // 1️⃣ mark notification as read
    await fetch(
      `http://localhost:5000/api/notifications/${notification.id}/read`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    // 2️⃣ close notification panel
    setShowNotifications(false);

    // 3️⃣ navigate to order details / my orders
    navigate(`/my-orders?orderId=${notification.order_id}`);
  } catch (err) {
    console.error("Notification click failed", err);
  }
};

  /* =====================
     LOGOUT
  ===================== */
  const handleLogout = () => {
    localStorage.clear();
    navigate("/user-login", { replace: true });
  };


  /* =====================
     RENDER
  ===================== */
  return (
    <>
      <nav className="navbar">
        <div
          className="nav-logo"
          onClick={() =>
            navigate(isLoggedIn ? "/user-dashboard" : "/")
          }
        >
          Messato
        </div>

        <div className="search-wrapper" ref={dropdownRef}>
          <div
            className="location-box"
            onClick={() => setShowDropdown(p => !p)}
          >
            📍 <span>{location}</span> ▼
          </div>

          {showDropdown && (
            <div className="location-dropdown">
              <div
                className="detect-location"
                onClick={detectLocation}
              >
                🎯 <strong>Detect current location</strong>
              </div>
            </div>
          )}

          <input
            className="search-input"
            placeholder="Search for Tiffins"
          />
        </div>

        <div className="nav-actions">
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
              <button onClick={() => navigate("/user-login")}>
                Login
              </button>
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
                onClick={() => setShowUserMenu(p => !p)}
              >
                {userInitial}
              </button>

              {showUserMenu && (
                <div className="user-dropdown">
                  <div onClick={() => navigate("/Profile")}>
                    PROFILE
                  </div>
                  <div
                    onClick={() =>
                      navigate("/user-dashboard")
                    }
                  >
                    Dashboard
                  </div>
                  <div
                    className="logout"
                    onClick={handleLogout}
                  >
                    Logout
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </nav>

      {/* 🔔 FLOATING NOTIFICATIONS */}
      {showNotifications && (
        <div className="notification-float" ref={notificationRef}>
          <div className="notification-header">
            Notifications
          </div>

          {!Array.isArray(notifications) ||
          notifications.length === 0 ? (
            <p className="empty">No notifications</p>
          ) : (
            notifications.map(n => (
              <div key={n.id} className={`notification-item ${n.is_read ? "" : "unread"}`} onClick={() => handleNotificationClick(n)}>
                <p>{n.message || "No message"}</p>
                <span>
                  {n.created_at
                    ?new Date(n.created_at).toLocaleString("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
})
                    : ""}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </>
  );
};

export default Navbar;

