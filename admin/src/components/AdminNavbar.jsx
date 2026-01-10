import React from "react";
import { useNavigate } from "react-router-dom";

const AdminNavbar = ({ toggle }) => {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("adminToken");
    navigate("/admin/login");
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button className="menu-btn" onClick={toggle}>☰</button>
        <h3>Admin Panel</h3>
      </div>

      <button onClick={logout}>Logout</button>
    </header>
  );
};

export default AdminNavbar;
