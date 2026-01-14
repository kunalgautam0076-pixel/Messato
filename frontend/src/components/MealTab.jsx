// import { useState } from "react";
import "./MealTabs.css";
// import { useNavigate } from "react-router-dom";
import {
  FaCoffee,
  FaUtensils,
  FaMoon,
  FaBoxOpen,
  FaShoppingCart,
   FaUser
} from "react-icons/fa";

const MealNavbar = ({ activeTab, setActiveTab })  => {
  // const [active, setActive] = useState("lunch");
  // const navigate = useNavigate();

  // const handleClick = (tab, path) => {
  //   setActiveTab(tab);
  //   if (path) navigate(path);
  // } ;

  return (
    <div className="meal-navbar">
      <div
        className={`meal-item ${activeTab === "breakfast" ? "active" : ""}`}
        onClick={() => setActiveTab("breakfast")}
      >
        <FaCoffee /> Breakfast
      </div>
      <div
        className={`meal-item ${activeTab === "lunch" ? "active" : ""}`}
        onClick={() => setActiveTab("lunch")}
      >
        <FaUtensils /> <span>Lunch</span>
      </div>

      <div
        className={`meal-item ${activeTab === "dinner" ? "active" : ""}`}
        onClick={() => setActiveTab("dinner")}
      >
        <FaMoon /> <span>Dinner</span>
      </div>

      <div
        className={`meal-item ${activeTab === "orders" ? "active" : ""}`}
        onClick={() => setActiveTab("orders")}
      >
        <FaBoxOpen /> <span>My Orders</span>
      </div>

      <div
        className={`meal-item ${activeTab === "cart" ? "active" : ""}`}
        onClick={() => setActiveTab("cart")}
      >
        <FaShoppingCart /> <span>Cart</span>
      </div>
       <div
        className={`meal-item ${activeTab === "profile" ? "active" : ""}`}
        onClick={() => setActiveTab("profile")}
      >
        <FaUser /> <span>Profile</span>
      </div>
    </div>
    
    
  );
};



export default MealNavbar;
