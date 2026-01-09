import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import AdminNavbar from "./AdminNavbar";
import "./AdminLayout.css";

const AdminLayout = () => {
  const [open, setOpen] = useState(false);

  return (
    <div className="admin-layout">
      <AdminSidebar open={open} />

      <div className="admin-main">
        <AdminNavbar toggle={() => setOpen(prev => !prev)} />

        <div
          className="admin-content"
          onClick={() => open && setOpen(false)}
        >
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
