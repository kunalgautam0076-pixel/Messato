import { NavLink } from "react-router-dom";
import "./sidebar.css";

const UserSidebar = () => {
  return (
    <aside className="sidebar">
      <h2 className="logo">Messato</h2>

      <nav>
        <NavLink to="/user-dashboard" className="">Dashboard</NavLink>
        <NavLink to="/find-tiffin">Find Tiffins</NavLink>
        <NavLink to="/my-orders">My Orders</NavLink>
        <NavLink to="/profile">Profile</NavLink>
        <NavLink to="/logout" className="logout">🚪 Logout</NavLink>
      </nav>
    </aside>
  );
};

export default UserSidebar;
