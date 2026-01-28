import { useEffect, useState } from "react";
import "./adminLayout.css";
import { FaBell, FaUserCircle, FaSignOutAlt } from "react-icons/fa";
import API from "../services/api";

const Navbar = ({ setOpen }) => {
  const [count, setCount] = useState(0);
  const [openBox, setOpenBox] = useState(false);
  const [notifications, setNotifications] = useState([]);

  /* =====================
     LOGOUT (UNCHANGED)
  ====================== */
  const logout = () => {
    localStorage.clear();
    window.location.href = "/admin-login";
  };

  /* =====================
     FETCH COUNT (SAFE)
  ====================== */
  useEffect(() => {
    let intervalId;

    const fetchCount = async () => {
      try {
        const res = await API.get("/admin/notifications/count");
        setCount(res?.data?.count || 0);
      } catch (err) {
        // 🔕 silent fail (backend may be down)
        setCount(0);
      }
    };

    fetchCount();
    intervalId = setInterval(fetchCount, 10000); // ⏱ slower + safer

    return () => clearInterval(intervalId);
  }, []);

  /* =====================
     OPEN NOTIFICATIONS
  ====================== */
  const toggleNotifications = async () => {
    setOpenBox((prev) => !prev);

    if (!openBox) {
      try {
        const res = await API.get("/admin/notifications");
        setNotifications(res.data || []);
      } catch (err) {
        setNotifications([]);
      }
    }
  };

  /* =====================
     MARK AS READ
  ====================== */
  const markAsRead = async (id) => {
    try {
      await API.put(`/admin/notifications/${id}/read`);

      setNotifications((prev) =>
        prev.map((n) =>
          n.id === id ? { ...n, is_read: 1 } : n
        )
      );

      setCount((c) => Math.max(c - 1, 0));
    } catch (err) {
      // silent fail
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

          {openBox && (
            <div
              className="notification-box"
              onClick={(e) => e.stopPropagation()}
            >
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
