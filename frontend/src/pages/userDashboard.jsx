import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "../components/navbar";
import MealTab from "../components/MealTab";
import InspirationCarousel from "../components/InspirationCarousel";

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
useEffect(() => {
  const token = localStorage.getItem("token");

  if (!token) {
    navigate("/", { replace: true });
  }
}, [navigate]);

  /* =========================
     1️⃣ READ LOCATION + FETCH VENDORS (1 KM)
  ========================== */
  useEffect(() => {
    const location = JSON.parse(localStorage.getItem("USER_LOCATION"));

    if (!location) {
      navigate("/select-location", { replace: true });
      return;
    }

 fetch(
  `http://localhost:5000/api/menu/nearby?lat=${location.lat}&lng=${location.lng}&radius=1`
)
  .then((res) => {
    if (!res.ok) {
      throw new Error(`HTTP error ${res.status}`);
    }
    return res.json();
  })
  .then((data) => {
    setVendors(data.services || []);
    setLoading(false);
  })
  .catch((err) => {
    console.error("Error fetching vendors:", err.message);
    setLoading(false);
  });
  }, [navigate]);

  /* =========================
     2️⃣ SMOOTH SCROLL ON TAB CHANGE
  ========================== */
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

  /* =========================
     3️⃣ FILTER VENDORS BY MEAL
  ========================== */
  const breakfastVendors = vendors.filter(
    (v) => v.meal_type === "breakfast"
  );

  const lunchVendors = vendors.filter(
    (v) => v.meal_type === "lunch"
  );

  const dinnerVendors = vendors.filter(
    (v) => v.meal_type === "dinner"
  );

  if (loading) {
    return <p style={{ textAlign: "center" }}>Loading nearby vendors…</p>;
  }

  return (
    <>
      <Navbar />
      <MealTab activeTab={activeTab} setActiveTab={setActiveTab} />

      {MEAL_TABS.includes(activeTab) && <InspirationCarousel />}

      <div className="dashboard-content">
        {/* BREAKFAST */}
        {activeTab === "breakfast" && (
          <section ref={breakfastRef}>
            <div className="fade-in">
              <BreakfastTab vendors={breakfastVendors} />
            </div>
          </section>
        )}

        {/* LUNCH */}
        {activeTab === "lunch" && (
          <section ref={lunchRef}>
            <div className="fade-in">
              <LunchTab vendors={lunchVendors} />
            </div>
          </section>
        )}

        {/* DINNER */}
        {activeTab === "dinner" && (
          <section ref={dinnerRef}>
            <div className="fade-in">
              <DinnerTab vendors={dinnerVendors} />
            </div>
          </section>
        )}
      </div>

      <Footer />
    </>
  );
};

export default UserDashboard;
