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
import "./userDashboard.css";

const UserDashboard = () => {
  const [activeTab, setActiveTab] = useState("lunch");

  // ✅ CART STATE
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cart")) || [];
    } catch {
      return [];
    }
  });

  const [showCart, setShowCart] = useState(false);

  // ✅ ADD TO CART
  const addToCart = (item) => {
    if (!item) return;

    const existing = cart.find((c) => c.id === item.id);
    const updated = existing
      ? cart.map((c) =>
          c.id === item.id
            ? { ...c, quantity: c.quantity + 1 }
            : c
        )
      : [...cart, { ...item, quantity: 1 }];

    setCart(updated);
    localStorage.setItem("cart", JSON.stringify(updated));
    setShowCart(true);
  };

  return (
    <>
      <Navbar />

      <MealTab activeTab={activeTab} setActiveTab={setActiveTab} />
{["lunch", "breakfast", "dinner"].includes(activeTab) && (
  <>
    <FilterTab />
    <InspirationCarousel />
  </>
)}
      <div className="dashboard-content">
        {activeTab === "lunch" && (
          <LunchTab onAddToCart={addToCart} />
        )}

        {activeTab === "breakfast" && (
          <BreakfastTab onAddToCart={addToCart} />
        )}

        {activeTab === "dinner" && (
          <DinnerTab onAddToCart={addToCart} />
        )}

        {activeTab === "orders" && <MyOrders />}

        {activeTab === "profile" && <Profile />}
      </div>

      {/* 🛒 CART DRAWER */}
      <CartPage
        cart={cart}
        setCart={setCart}
        isOpen={showCart}
        onClose={() => setShowCart(false)}
      />
    </>
  );
};

export default UserDashboard;
