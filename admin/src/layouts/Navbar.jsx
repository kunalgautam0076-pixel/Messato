import { useEffect, useState } from "react";
import "./adminLayout.css";
import { FaBell, FaUserCircle, FaSignOutAlt } from "react-icons/fa";
import API from "../services/api";

const Navbar = ({ setOpen }) => {
  const [count, setCount] = useState(0);
  const [openBox, setOpenBox] = useState(false);
  const [notifications, setNotifications] = useState([]);

  /* =====================
     LOGOUT
  ====================== */
  const logout = () => {
    localStorage.clear();
    window.location.href = "/admin-login";
  };

  /* =====================
     FETCH COUNT (AUTO)
  ====================== */
  useEffect(() => {
    fetchCount();
    const interval = setInterval(fetchCount, 5000); // 🔁 auto refresh
    return () => clearInterval(interval);
  }, []);

  const fetchCount = async () => {
    try {
      const res = await API.get("/admin/notifications/count");
      setCount(res.data.count || 0);
    } catch (err) {
      console.error("Notification count error", err);
    }
  };

  /* =====================
     OPEN NOTIFICATIONS
  ====================== */
  const toggleNotifications = async () => {
    setOpenBox(!openBox);

    if (!openBox) {
      try {
        const res = await API.get("/admin/notifications");
        setNotifications(res.data || []);
      } catch (err) {
        console.error("Notification fetch error", err);
      }
    }
  };

  /* =====================
     MARK AS READ
  ====================== */
  const markAsRead = async (id) => {
    try {
      await API.put(`/admin/notifications/${id}/read`);

      // UI update instantly
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === id ? { ...n, is_read: 1 } : n
        )
      );

      setCount((c) => Math.max(c - 1, 0));
    } catch (err) {
      console.error("Mark read error", err);
    }
  };

  return (
    <header className="navbar">
      {/* LEFT */}
      <div className="nav-left">
        <button className="hamburger" onClick={() => setOpen(true)}>
          ☰
        </button>
      </div>

      {/* CENTER SEARCH */}
      <div className="nav-search">
        <input
          type="text"
          placeholder="Search vendors, users, orders..."
        />
      </div>

      {/* RIGHT */}
      <div className="nav-right">
        {/* 🔔 NOTIFICATION */}
        <div className="notification" onClick={toggleNotifications}>
          <FaBell />
          {count > 0 && (
            <span className="notification-count">{count}</span>
          )}

          {/* DROPDOWN */}
          {openBox && (
            <div className="notification-box" onClick={(e) => e.stopPropagation()}>
              <h4>Notifications</h4>

              {notifications.length === 0 && (
                <p className="empty">No notifications</p>
              )}

              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`notify-item ${n.is_read ? "read" : ""}`}
                  onClick={() => markAsRead(n.id)}
                >
                  {!n.is_read && <span className={`dot ${n.type}`} />}
                  <p>{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ADMIN BADGE */}
        <div className="admin-badge">
          <FaUserCircle />
          <span>Admin User</span>
        </div>

        {/* LOGOUT */}
        <button className="navbar-logout" onClick={logout}>
          <FaSignOutAlt /> Logout
        </button>
      </div>
    </header>
  );
};

export default Navbar;
