import { useState } from "react";
import "./VendorMenuPage.css";
// import Navbar from "../components/navbar";
// import VendorSideMenu from "./VendorSideMenu";

/* ===== FULL INDIAN MENU DATA ===== */
const MENU_DATA = {
  breakfast: [
    {
      id: 1,
      name: "Poha",
      category: "Maharashtrian",
      price: 40,
      img: "https://images.unsplash.com/photo-1601050690597-df0568f70950",
    },
    {
      id: 2,
      name: "Idli Sambhar",
      category: "South Indian",
      price: 50,
      img: "https://images.unsplash.com/photo-1589302168068-964664d93dc0",
    },
    {
      id: 3,
      name: "Aloo Paratha",
      category: "Punjabi",
      price: 70,
      img: "https://images.unsplash.com/photo-1626078298662-2d2aefc4c6e2",
    },
    {
      id: 4,
      name: "Khaman",
      category: "Gujarati",
      price: 45,
      img: "https://images.unsplash.com/photo-1626078298993-5fd7a4e5d8d1",
    },
  ],

  lunch: [
    {
      id: 5,
      name: "Veg Thali",
      category: "Punjabi",
      price: 130,
      img: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46",
    },
    {
      id: 6,
      name: "Varan Bhaat",
      category: "Maharashtrian",
      price: 110,
      img: "https://images.unsplash.com/photo-1604908177522-0503c9b4f90c",
    },
    {
      id: 7,
      name: "Rajma Chawal",
      category: "North Indian",
      price: 120,
      img: "https://images.unsplash.com/photo-1600628422019-0d6b6c5b2c6f",
    },
  ],

  dinner: [
    {
      id: 8,
      name: "Paneer Butter Masala",
      category: "Punjabi",
      price: 160,
      img: "https://images.unsplash.com/photo-1600628422019-0d6b6c5b2c6f",
    },
    {
      id: 9,
      name: "Dosa",
      category: "South Indian",
      price: 90,
      img: "https://images.unsplash.com/photo-1617196034738-26c6f26f44fd",
    },
    {
      id: 10,
      name: "Misal Pav",
      category: "Maharashtrian",
      price: 80,
      img: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46",
    },
  ],
};

const VendorMenuPage = () => {
  const [activePage, setActivePage] = useState("menu");
  const [activeTab, setActiveTab] = useState("breakfast");

  return (
    <>
      {/* <Navbar />

      <div className="vendor-dashboard-layout">
        <VendorSideMenu setActivePage={setActivePage} /> */}

        <div className="vendor-dashboard-content">
          {activePage === "menu" && (
            <>
              <h2 className="menu-title">Today’s Menu</h2>

              {/* ===== MEAL TYPE BUTTONS ===== */}
              <div className="meal-tabs">
                <button
                  className={activeTab === "breakfast" ? "active" : ""}
                  onClick={() => setActiveTab("breakfast")}
                >
                  Breakfast
                </button>
                <button
                  className={activeTab === "lunch" ? "active" : ""}
                  onClick={() => setActiveTab("lunch")}
                >
                  Lunch
                </button>
                <button
                  className={activeTab === "dinner" ? "active" : ""}
                  onClick={() => setActiveTab("dinner")}
                >
                  Dinner
                </button>
              </div>

              {/* ===== FOOD CARDS ===== */}
              <div className="food-grid">
                {MENU_DATA[activeTab].map((item) => (
                  <div className="food-card" key={item.id}>
                    <img src={item.img} alt={item.name} />

                    <div className="food-info">
                      <h4>{item.name}</h4>
                      <span>{item.category}</span>
                      <p>₹ {item.price}</p>
                    </div>

                    <div className="food-actions">
                      <button className="edit">Update</button>
                      <button className="delete">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
      
            </>
          )}
           
        </div>
    
    </>
  );
};

export default VendorMenuPage;