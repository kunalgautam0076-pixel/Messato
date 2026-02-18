import { NavLink, useNavigate } from "react-router-dom";
import {
  FiHome,
  FiBook,
  FiShoppingBag,
  FiRepeat,
  FiMap,
  FiCreditCard,
  FiUser,
  FiSettings,
  FiLogOut,
} from "react-icons/fi";
import "./VendorDashboard.css";

const VendorSideMenu = () => {
  const navigate = useNavigate();

  // 🔥 Get vendor from localStorage
  const vendor = JSON.parse(localStorage.getItem("vendor"));
  const status = vendor?.status;

  const handleLogout = () => {
    localStorage.clear();
    navigate("/vendor-auth");
  };

  return (
    <aside className="vendor-sidebar">

      {/* LOGO */}
      <div className="vendor-logo">
        <h2>Messato</h2>
        <span>Vendor</span>
      </div>

      {/* STATUS BADGE */}
      {status && status !== "approved" && (
        <div className={`status-badge ${status}`}>
          {status === "pending" && "⏳ Under Review"}
          {status === "rejected" && "❌ Rejected"}
          {status === "incomplete" && "⚠ Complete Profile"}
        </div>
      )}

      {/* MAIN MENU */}
      <nav className="vendor-menu">

        {/* ONLY SHOW FULL MENU IF APPROVED */}
        {status === "approved" && (
          <>
            <NavLink to="/vendor-dashboard/home" className="menu-link">
              <FiHome /> Dashboard
            </NavLink>

            <NavLink to="/vendor-dashboard/menu" className="menu-link">
              <FiBook /> Menu
            </NavLink>

            <NavLink to="/vendor-dashboard/orders" className="menu-link">
              <FiShoppingBag /> Orders
            </NavLink>

            <NavLink to="/vendor-dashboard/subscriptions" className="menu-link">
              <FiRepeat /> Subscriptions
            </NavLink>

            <NavLink to="/vendor-dashboard/live-tracking" className="menu-link">
              <FiMap /> Live Tracking
            </NavLink>

            <NavLink to="/vendor-dashboard/payments" className="menu-link">
              <FiCreditCard /> Payments
            </NavLink>

            <NavLink to="/vendor-dashboard/reports" className="menu-link">
              <FiCreditCard /> Reports
            </NavLink>
          </>
        )}

        {/* ALWAYS SHOW SHOP PROFILE */}
        <NavLink to="/vendor-dashboard/shop-profile" className="menu-link">
          <FiUser /> Shop Profile
        </NavLink>

      </nav>

      {/* BOTTOM ACTIONS */}
      <div className="sidebar-bottom">
        <NavLink to="/vendor-dashboard/settings" className="menu-link bottom">
          <FiSettings /> Settings
        </NavLink>

        <button className="logout-btn" onClick={handleLogout}>
          <FiLogOut /> Logout
        </button>
      </div>

    </aside>
  );
};

export default VendorSideMenu;
