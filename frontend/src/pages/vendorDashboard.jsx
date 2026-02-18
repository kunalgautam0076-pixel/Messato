import { useEffect, useState } from "react";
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
  const [statusChecked, setStatusChecked] = useState(false);

  /* ===============================
     🔥 LOAD VENDOR + FETCH STATUS
  ================================ */
  useEffect(() => {
   const storedVendor = localStorage.getItem("vendor");
const token = localStorage.getItem("vendorToken");

if (!storedVendor || !token) {
  navigate("/vendor-auth");
  return;
}


    const parsedVendor = JSON.parse(storedVendor);
    setVendor(parsedVendor);

    const fetchStatus = async () => {
      try {
        const res = await API.get("/vendor/status");

        const updatedVendor = {
          ...parsedVendor,
          status: res.data.status,
          reject_reason: res.data.reject_reason,
        };

        localStorage.setItem("vendor", JSON.stringify(updatedVendor));
        setVendor(updatedVendor);

        if (
          parsedVendor.status !== "approved" &&
          res.data.status === "approved"
        ) {
          alert("🎉 Your profile has been approved! Dashboard unlocked.");
        }

      } catch (err) {
        console.error("Status fetch failed:", err);
      } finally {
  setLoading(false);
  setStatusChecked(true); // ✅ ADD THIS
}

    };

    fetchStatus();

    const interval = setInterval(fetchStatus, 5000);
    return () => clearInterval(interval);

  }, [navigate]);

 if (loading || !vendor || !statusChecked)
  return <div style={{ padding: 50 }}>Loading...</div>;


  /* ================================
     🔥 CORE LOGIC
  ================================= */

  // 1️⃣ NEW VENDOR → SHOW PROFILE FORM
  if (vendor.status === "incomplete") {
    return <VendorShopProfilePage />;
  }

  // 2️⃣ PROFILE SUBMITTED → UNDER REVIEW
  if (vendor.status === "pending") {
    return <UnderReviewPage />;
  }

  // 3️⃣ REJECTED
  if (vendor.status === "rejected") {

    // 🔥 If user clicks Reapply → allow shop profile route
    if (location.pathname.includes("shop-profile")) {
      return <VendorShopProfilePage />;
    }

    return <RejectedPage reason={vendor.reject_reason} />;
  }

  // 4️⃣ APPROVED → FULL DASHBOARD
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
