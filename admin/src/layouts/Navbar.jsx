
import { useEffect, useState } from "react";
import "./adminLayout.css";
import { FaBell, FaUserCircle, FaSignOutAlt } from "react-icons/fa";
import API from "../services/api";
import { jwtDecode } from "jwt-decode";

const Navbar = ({ setOpen }) => {
  const [count, setCount] = useState(0);
  const [openBox, setOpenBox] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [admin, setAdmin] = useState({
    name: "Admin",
    email: "admin@messato.com"
  });

  /* =====================
     🔐 LOAD ADMIN FROM TOKEN (SAFE)
  ====================== */
  useEffect(() => {
    const token = localStorage.getItem("adminToken");

    if (!token) {
      window.location.href = "/admin-login";
      return;
    }

    try {
      const decoded = jwtDecode(token);

      setAdmin({
        name: decoded?.name || "Admin",
        email: decoded?.email || "admin@messato.com"
      });
    } catch (err) {
      console.warn("Invalid admin token");
      localStorage.removeItem("adminToken");
      window.location.href = "/admin-login";
    }
  }, []);

  /* =====================
     🚪 LOGOUT
  ====================== */
  // const logout = () => {
  //   localStorage.removeItem("adminToken");
  //   window.location.href = "/admin-login";
  // };


  const logout = async () => {
  try {
    await API.post("/admin/audit/logout"); // ✅ AUDIT LOG
  } catch (err) {
    // silent fail
  }

  localStorage.removeItem("adminToken");
  window.location.href = "/admin-login";
};


  /* =====================
     🔔 FETCH NOTIFICATION COUNT (SAFE)
  ====================== */
  useEffect(() => {
    let intervalId;

    const fetchCount = async () => {
      try {
        const token = localStorage.getItem("adminToken");
        if (!token) return;

        const res = await API.get("/admin/notifications/count", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        setCount(res?.data?.count || 0);
      } catch (err) {
        console.warn("Notification count error");
        setCount(0);
      }
    };

    fetchCount();
    intervalId = setInterval(fetchCount, 15000);

    return () => clearInterval(intervalId);
  }, []);

  /* =====================
     📬 OPEN NOTIFICATIONS
  ====================== */
  const toggleNotifications = async () => {
    setOpenBox((prev) => !prev);

    if (!openBox) {
      try {
        const token = localStorage.getItem("adminToken");
        if (!token) return;

        const res = await API.get("/admin/notifications", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        setNotifications(res.data || []);
      } catch (err) {
        console.warn("Notification fetch failed");
        setNotifications([]);
      }
    }
  };

  /* =====================
     ✔ MARK AS READ
  ====================== */
  const markAsRead = async (id) => {
    try {
      const token = localStorage.getItem("adminToken");
      if (!token) return;

      await API.put(
        `/admin/notifications/${id}/read`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setNotifications((prev) =>
        prev.map((n) =>
          n.id === id ? { ...n, is_read: 1 } : n
        )
      );

      setCount((c) => Math.max(c - 1, 0));
    } catch (err) {
      console.warn("Mark as read failed");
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

      {/* CENTER */}
      <div className="nav-search">
        <input
          type="text"
          placeholder="Search vendors, users, orders..."
        />
      </div>

      {/* RIGHT */}
      <div className="nav-right">
        {/* 🔔 NOTIFICATIONS */}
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

        {/* 👤 ADMIN INFO */}
        <div className="admin-badge">
          <FaUserCircle />
          <span>{admin.email}</span>
        </div>

        {/* 🚪 LOGOUT */}
        <button className="navbar-logout" onClick={logout}>
          <FaSignOutAlt /> Logout
        </button>
      </div>
    </header>
  );
};

export default Navbar;

