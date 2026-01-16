import { useState } from "react";
import Navbar from "../components/navbar";
import MealTab from "../components/MealTab";
import InspirationCarousel from "../components/InspirationCarousel";
import FilterTab from "../components/filterbar";
import LunchTab from "../components/LunchTab";
import BreakfastTab from "../components/breakFastTab";
import DinnerTab from "../components/DinnerTab";
import CartPage from "../pages/CartPage";
import MyOrders from "../pages/MyOrder";
import Profile from "../pages/profile";
import Footer from "../components/footer";
import "./userDashboard.css";

const UserDashboard = () => {
  const [activeTab, setActiveTab] = useState("lunch");

  return (
    <>
      <Navbar />

      <MealTab activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Filters & inspiration only for meal tabs */}
      {["lunch", "breakfast", "dinner"].includes(activeTab) && (
        <>
          <FilterTab />
          <InspirationCarousel />
        </>
      )}

      <div className="dashboard-content">
        {activeTab === "lunch" && <LunchTab />}
        {activeTab === "breakfast" && <BreakfastTab />}
        {activeTab === "dinner" && <DinnerTab />}

        {activeTab === "cart" && <CartPage />}
        {activeTab === "orders" && <MyOrders />}
        {activeTab === "profile" && <Profile />}
      </div>

      <Footer />
    </>
  );
};

export default UserDashboard;
