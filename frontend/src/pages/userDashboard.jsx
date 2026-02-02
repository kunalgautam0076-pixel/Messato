import { useState, useRef, useEffect } from "react";
import Navbar from "../components/navbar";
import MealTab from "../components/MealTab";
import InspirationCarousel from "../components/InspirationCarousel";
import FilterTab from "../components/filterbar";

import LunchTab from "../components/LunchTab";
import BreakfastTab from "../components/breakFastTab";
import DinnerTab from "../components/DinnerTab";
// import CartPage from "../pages/CartPage";
// import MyOrders from "../pages/MyOrder";
// import Profile from "../pages/profile";

import Footer from "../components/footer";
import "./userDashboard.css";

const MEAL_TABS = ["breakfast", "lunch", "dinner"];

const UserDashboard = () => {
  const [activeTab, setActiveTab] = useState("breakfast");

  const breakfastRef = useRef(null);
  const lunchRef = useRef(null);
  const dinnerRef = useRef(null);

  // ✅ Smooth scroll ONLY for meal tabs
  useEffect(() => {
    const refMap = {
      breakfast: breakfastRef,
      lunch: lunchRef,
      dinner: dinnerRef
    };

    if (MEAL_TABS.includes(activeTab)) {
      setTimeout(() => {
        refMap[activeTab]?.current?.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }, 50); // ⏱ wait for DOM render
    }
  }, [activeTab]);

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
            {/* <h2 className="meal-title">ORDER BREAKFAST</h2> */}
            <div className="fade-in">
            <BreakfastTab />
            </div>
          </section>
        )}

        {/* LUNCH */}
        {activeTab === "lunch" && (
          <section ref={lunchRef}>
            {/* <h2 className="meal-title">ORDER LUNCH</h2> */}
            <div className="fade-in">
            <LunchTab />
            </div>
          </section>
        )}

        {/* DINNER */}
        {activeTab === "dinner" && (
          <section ref={dinnerRef}>
            <div className="fade-in">
            {/* <h2 className="meal-title">ORDER DINNER</h2> */}
            <DinnerTab />
            </div>
          </section>
        )}

        {/* OTHER TABS (NO SCROLL) */}
        {/* {activeTab === "cart" && <CartPage />}
        {activeTab === "orders" && <MyOrders />}
        {activeTab === "profile" && <Profile />} */}
      </div>

      <Footer />
    </>
  );
};

export default UserDashboard;
