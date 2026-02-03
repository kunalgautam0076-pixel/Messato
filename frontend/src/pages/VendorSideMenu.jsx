

import { NavLink } from "react-router-dom";
import "./VendorDashboard.css";

const VendorSideMenu = () => {
  return (
    <div className="vendor-sidebar">
      <h2 className="vendor-logo">
        Messato <span>Vendor</span>
      </h2>
      <NavLink to="/vendor-dashboard/home" className="sidebar-link">
        Dashboard
      </NavLink>
      <NavLink to="/vendor-dashboard/menu" className="sidebar-link">
        Menu
      </NavLink>

      <NavLink to="/vendor-dashboard/orders" className="sidebar-link">
        Orders
      </NavLink>

      <NavLink to="/vendor-dashboard/subscriptions" className="sidebar-link">
        Subscriptions
      </NavLink>

      <NavLink to="/vendor-dashboard/live-tracking" className="sidebar-link">
        Live Tracking
      </NavLink>

      <NavLink to="/vendor-dashboard/payments" className="sidebar-link">
        Payments
      </NavLink>

      <NavLink to="/vendor-dashboard/shop-profile" className="sidebar-link">
        Shop Profile
      </NavLink>

      {/* <NavLink to="/vendor-dashboard/otp-delivery" className="sidebar-link">
        OTP Delivery
      </NavLink> */}
    </div>
  );
};

export default VendorSideMenu;
