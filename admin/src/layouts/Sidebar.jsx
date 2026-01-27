import { NavLink } from "react-router-dom";
import {
  FaHome,
  FaUsers,
  FaStore,
  FaGift,
  FaCog,
  FaTimes
} from "react-icons/fa";
import "./adminLayout.css";

const Sidebar = ({ open, setOpen }) => {
  const closeSidebar = () => {
    if (window.innerWidth <= 1024) setOpen(false);
  };

  const logout = () => {
    localStorage.clear();
    window.location.href = "/admin-login";
  };

  return (
    <>
      <aside className={`sidebar ${open ? "open" : ""}`}>
        {/* HEADER */}
        <div className="sidebar-header">
          <h2 className="logo">Messato</h2>

          {/* Close button (mobile/tablet only) */}
          <button className="close-btn" onClick={() => setOpen(false)}>
            <FaTimes />
          </button>
        </div>

        {/* MENU */}
        <nav className="menu">
          <NavLink to="/admin" end onClick={closeSidebar}>
            <FaHome /> <span>Dashboard</span>
          </NavLink>

          <NavLink to="/admin/users" onClick={closeSidebar}>
            <FaUsers /> <span>Users</span>
          </NavLink>

          <NavLink to="/admin/vendors" onClick={closeSidebar}>
            <FaStore /> <span>Vendor</span>
          </NavLink>

          <NavLink to="/admin/subscription" onClick={closeSidebar}>
            <FaGift /> <span>Subscription</span>
          </NavLink>

          <NavLink to="/admin/settings" onClick={closeSidebar}>
            <FaCog /> <span>Setting</span>
          </NavLink>
        </nav>

        {/* LOGOUT (ONLY MOBILE/TABLET) */}
        <button className="sidebar-logout" onClick={logout}>
          Logout
        </button>
      </aside>

      {/* OVERLAY */}
      {open && <div className="sidebar-overlay" onClick={() => setOpen(false)} />}
    </>
  );
};

export default Sidebar;
