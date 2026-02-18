import { useState, useEffect } from "react";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import Navbar from "../components/navbar";
import VendorSideMenu from "./VendorSideMenu";
import VendorShopProfilePage from "./VendorShopProfilePage";
import UnderReviewPage from "./UnderReviewPage";
import RejectedPage from "./RejectedPage";
import API from "../utils/api";

const VendorDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/user-login");
      return;
    }

    const fetchVendorStatus = async () => {
      try {
        const res = await API.get("/vendor/status"); 
        // backend se vendor details aa rahe hone chahiye

        setVendor(res.data);

      } catch (err) {
        console.error("Status fetch failed:", err);
        navigate("/user-login");
      } finally {
        setLoading(false);
      }
    };

    fetchVendorStatus();

  }, [navigate]);

  if (loading) {
    return <div style={{ padding: 50 }}>Loading...</div>;
  }

  if (!vendor) {
    return <div>No vendor data</div>;
  }

  /* ================= CORE LOGIC ================= */

  if (vendor.status === "incomplete") {
    return <VendorShopProfilePage />;
  }

  if (vendor.status === "pending") {
    return <UnderReviewPage />;
  }

  if (vendor.status === "rejected") {
    if (location.pathname.includes("shop-profile")) {
      return <VendorShopProfilePage />;
    }
    return <RejectedPage reason={vendor.reject_reason} />;
  }

  if (vendor.status === "approved") {
    return (
      <>
        <Navbar />
        <div className="vendor-dashboard-layout">
          <VendorSideMenu />
          <div className="vendor-dashboard-content">
            <Outlet />
          </div>
        </div>
      </>
    );
  }

  return <div>Loading...</div>;
};

export default VendorDashboard;
