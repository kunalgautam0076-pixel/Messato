import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "../components/navbar";
import MealTab from "../components/MealTab";
import InspirationCarousel from "../components/InspirationCarousel";
// import FilterTab from "../components/filterbar";

import LunchTab from "../components/LunchTab";
import BreakfastTab from "../components/breakFastTab";
import DinnerTab from "../components/DinnerTab";

import Footer from "../components/footer";
import "./userDashboard.css";

const MEAL_TABS = ["breakfast", "lunch", "dinner"];

const UserDashboard = () => {
  const [activeTab, setActiveTab] = useState("breakfast");
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const breakfastRef = useRef(null);
  const lunchRef = useRef(null);
  const dinnerRef = useRef(null);

  /* ✅ CHECK LOCATION + FETCH VENDORS */
  useEffect(() => {
    const location = JSON.parse(localStorage.getItem("userLocation"));

    if (!location) {
      navigate("/select-location");
      return;
    }

    fetch(
      `http://localhost:5000/vendors/nearby?lat=${location.lat}&lng=${location.lng}`
    )
      .then((res) => res.json())
      .then((data) => {
        setVendors(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching vendors:", err);
        setLoading(false);
      });
  }, [navigate]);

  /* ✅ Smooth scroll ONLY for meal tabs */
  useEffect(() => {
    const refMap = {
      breakfast: breakfastRef,
      lunch: lunchRef,
      dinner: dinnerRef,
    };

    if (MEAL_TABS.includes(activeTab)) {
      setTimeout(() => {
        refMap[activeTab]?.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 50);
    }
  }, [activeTab]);

  if (loading) {
    return <p style={{ textAlign: "center" }}>Loading nearby vendors...</p>;
  }

  return (
    <>
      <Navbar />
      <MealTab activeTab={activeTab} setActiveTab={setActiveTab} />

      {MEAL_TABS.includes(activeTab) && (
        <>
          {/* <FilterTab /> */}
          <InspirationCarousel />
        </>
      )}

      <div className="dashboard-content">
        {/* BREAKFAST */}
        {activeTab === "breakfast" && (
          <section ref={breakfastRef}>
            <div className="fade-in">
              <BreakfastTab vendors={vendors} />
            </div>
          </section>
        )}

        {/* LUNCH */}
        {activeTab === "lunch" && (
          <section ref={lunchRef}>
            <div className="fade-in">
              <LunchTab vendors={vendors} />
            </div>
          </section>
        )}

        {/* DINNER */}
        {activeTab === "dinner" && (
          <section ref={dinnerRef}>
            <div className="fade-in">
              <DinnerTab vendors={vendors} />
            </div>
          </section>
        )}
      </div>

      <Footer />
    </>
  );
};

export default UserDashboard;
