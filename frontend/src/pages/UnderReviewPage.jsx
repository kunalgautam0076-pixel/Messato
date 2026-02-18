import { useEffect } from "react";
import API from "../utils/api";
import "./UnderReviewPage.css";
import Navbar from "../components/navbar";

const UnderReviewPage = () => {

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await API.get("/vendor/status");

        if (res.data.status === "approved") {
          const vendor = JSON.parse(localStorage.getItem("vendor"));

          localStorage.setItem(
            "vendor",
            JSON.stringify({
              ...vendor,
              status: "approved"
            })
          );

          window.location.reload();
        }

      } catch (err) {
        console.error("Status check failed", err);
      }
    };

    const interval = setInterval(checkStatus, 5000);
    return () => clearInterval(interval);

  }, []);

  return (
    <div>
    <Navbar /> 
    <div className="status-wrapper">
         
      <div className="status-card glass">
        <div className="loader-ring"></div>

        <h2>Profile Under Review</h2>
        <p>
          Our team is reviewing your shop details and documents.
          <br />
          This usually takes 24–48 hours.
        </p>

        <div className="status-footer">
          <span className="pulse-dot"></span>
          Checking approval status automatically...
        </div>
      </div>
    </div>
    </div>
  );
};

export default UnderReviewPage;
