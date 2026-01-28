// import { useState } from "react";
import Navbar from "../components/navbar";
import VendorSideMenu from "./VendorSideMenu";
import { Outlet } from "react-router-dom";
import "./VendorDashboard.css";

const VendorDashboard = () => {
  return (
    <>
      <Navbar />

      <div className="vendor-dashboard-layout">
        {/* Sidebar */}
        <VendorSideMenu />

        {/* Main Content */}
        <div className="vendor-dashboard-content">
          <Outlet />
        </div>
      </div>
    </>
  );
};

export default VendorDashboard;
