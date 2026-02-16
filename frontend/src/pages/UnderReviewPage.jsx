import { useEffect } from "react";
import API from "../utils/api";

const UnderReviewPage = () => {

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await API.get("/vendor/status");

        if (res.data.status === "approved") {

          // 🔥 Update localStorage
          const vendor = JSON.parse(localStorage.getItem("vendor"));

          localStorage.setItem(
            "vendor",
            JSON.stringify({
              ...vendor,
              status: "approved"
            })
          );

          alert("🎉 Your profile has been approved!");
          window.location.reload();
        }

      } catch (err) {
        console.error("Status check failed", err);
      }
    };

    // Check every 5 seconds
    const interval = setInterval(checkStatus, 5000);

    return () => clearInterval(interval);

  }, []);

  return (
    <div className="status-page">
      <h2>⏳ Your profile is under review</h2>
      <p>Please wait for admin approval.</p>
    </div>
  );
};

export default UnderReviewPage;
