import React from "react";
import { useNavigate } from "react-router-dom";

const AdminNavbar = () => {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("adminToken");
    navigate("/admin/login");
  };

  return (
    <header className="navbar">
      <h3>Admin Panel</h3>
      <button onClick={logout}>Logout</button>
    </header>
  );
};

export default AdminNavbar;
