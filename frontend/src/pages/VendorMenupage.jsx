
// import { useEffect, useState } from "react";
// import axios from "axios";
// import "./VendorMenuPage.css";

// const VendorMenuPage = () => {
//   const [activeTab, setActiveTab] = useState("breakfast");
//   const [menuList, setMenuList] = useState([]);

//   const [showModal, setShowModal] = useState(false);
//   const [isEditing, setIsEditing] = useState(false);
//   const [editId, setEditId] = useState(null);

//   const [form, setForm] = useState({
//     name: "",
//     price: "",
//     cuisine: "",
//     foodType: "veg",
//   });

//   const [imageFile, setImageFile] = useState(null);
//   const [preview, setPreview] = useState(null);

//   /* ================= FETCH MENU ================= */
//   const fetchMenu = async () => {
//     const res = await axios.get(
//       "http://localhost:5000/api/vendor/menu",
//       { withCredentials: true }
//     );
//     setMenuList(res.data);
//   };

//   useEffect(() => {
//     fetchMenu();
//   }, []);

//   /* ================= HANDLERS ================= */
//   const handleChange = (e) => {
//     setForm({ ...form, [e.target.name]: e.target.value });
//   };

//   const handleImageChange = (e) => {
//     const file = e.target.files[0];
//     if (!file) return;
//     setImageFile(file);
//     setPreview(URL.createObjectURL(file));
//   };

//   /* ================= SAVE / UPDATE ================= */
//   const saveMenuItem = async () => {
//     try {
//       const formData = new FormData();
//       formData.append("name", form.name);
//       formData.append("price", form.price);
//       formData.append("cuisine", form.cuisine);
//       formData.append("foodType", form.foodType);
//       formData.append("mealType", activeTab);

//       if (imageFile) {
//         formData.append("image", imageFile);
//       }

//       if (isEditing) {
//         await axios.put(
//           `http://localhost:5000/api/vendor/menu/${editId}`,
//           formData,
//           { withCredentials: true }
//         );
//       } else {
//         await axios.post(
//           "http://localhost:5000/api/vendor/menu",
//           formData,
//           { withCredentials: true }
//         );
//       }

//       resetModal();
//       fetchMenu();
//     } catch (err) {
//       alert("Failed to save menu item");
//     }
//   };

//   /* ================= EDIT ================= */
//   const editMenu = (item) => {
//     setIsEditing(true);
//     setEditId(item.id);

//     setForm({
//       name: item.name,
//       price: item.price,
//       cuisine: item.cuisine,
//       foodType: item.food_type || "veg",
//     });

//     setPreview(item.image);
//     setImageFile(null);
//     setShowModal(true);
//   };

//   /* ================= DELETE ================= */
//   const deleteMenu = async (id) => {
//     await axios.delete(
//       `http://localhost:5000/api/vendor/menu/${id}`,
//       { withCredentials: true }
//     );
//     fetchMenu();
//   };

//   const resetModal = () => {
//     setShowModal(false);
//     setIsEditing(false);
//     setEditId(null);
//     setForm({ name: "", price: "", cuisine: "", foodType: "veg" });
//     setImageFile(null);
//     setPreview(null);
//   };

//   const filteredMenu = menuList.filter(
//     (item) =>
//       item.meal_type &&
//       item.meal_type.toLowerCase() === activeTab
//   );

//   return (
//     <div className="vendor-menu-page">
//       <h2>Manage Menu</h2>

//       <div className="meal-tabs">
//         {["breakfast", "lunch", "dinner"].map((tab) => (
//           <button
//             key={tab}
//             className={activeTab === tab ? "active" : ""}
//             onClick={() => setActiveTab(tab)}
//           >
//             {tab.toUpperCase()}
//           </button>
//         ))}
//       </div>

//       <button className="add-btn" onClick={() => setShowModal(true)}>
//         ➕ Add Menu Item
//       </button>

//       <div className="food-grid">
//         {filteredMenu.map((item) => (
//           <div className="food-card" key={item.id}>
//             <img src={item.image} alt={item.name} />

//             <div className="food-info">
//               <h4>{item.name}</h4>
//               <p>₹ {item.price}</p>
//               <small>{item.food_type}</small>
//               <span className="cuisine-tag">{item.cuisine}</span>
//             </div>

//             <div className="card-actions">
//               <button
//                 className="edit-btn"
//                 onClick={() => editMenu(item)}
//               >
//                 ✏️ Edit
//               </button>
//               <button
//                 className="delete-btn"
//                 onClick={() => deleteMenu(item.id)}
//               >
//                 🗑 Delete
//               </button>
//             </div>
//           </div>
//         ))}
//       </div>

//       {showModal && (
//         <div className="modal-overlay">
//           <div className="modal">
//             <h3>{isEditing ? "Update Menu" : "Add Menu"}</h3>

//             <input
//               name="name"
//               value={form.name}
//               onChange={handleChange}
//               placeholder="Food name"
//             />

//             <input
//               name="price"
//               type="number"
//               value={form.price}
//               onChange={handleChange}
//               placeholder="Price"
//             />

//             <input
//               name="cuisine"
//               value={form.cuisine}
//               onChange={handleChange}
//               placeholder="Cuisine"
//             />

//             <select
//               name="foodType"
//               value={form.foodType}
//               onChange={handleChange}
//             >
//               <option value="veg">Veg</option>
//               <option value="non-veg">Non-Veg</option>
//             </select>

//             <input type="file" accept="image/*" onChange={handleImageChange} />
//             {preview && <img src={preview} className="preview-img" />}

//             <div className="modal-actions">
//               <button onClick={saveMenuItem}>
//                 {isEditing ? "Update" : "Save"}
//               </button>
//               <button className="cancel-btn" onClick={resetModal}>
//                 Cancel
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default VendorMenuPage;



import { useEffect, useState } from "react";
import axios from "axios";
import "./VendorMenuPage.css";

const VendorMenuPage = () => {
  const [activeTab, setActiveTab] = useState("breakfast");
  const [menuList, setMenuList] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    price: "",
    cuisine: "",
    foodType: "veg",
  });

  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);

  /* ================= FETCH MENU ================= */
  const fetchMenu = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/vendor/menu",
        { withCredentials: true }
      );
      setMenuList(res.data);
    } catch (err) {
      console.error("FETCH MENU ERROR:", err);
    }
  };

  useEffect(() => {
    fetchMenu();
  }, []);

  /* ================= HANDLERS ================= */
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  /* ================= SAVE / UPDATE ================= */
  const saveMenuItem = async () => {
    try {
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("price", form.price);
      formData.append("cuisine", form.cuisine);

      // ✅ FIX 1: backend expects food_type
      formData.append("food_type", form.foodType);

      formData.append("mealType", activeTab);

      if (imageFile) {
        formData.append("image", imageFile);
      }

      if (isEditing) {
        await axios.put(
          `http://localhost:5000/api/vendor/menu/${editId}`,
          formData,
          { withCredentials: true }
        );
      } else {
        await axios.post(
          "http://localhost:5000/api/vendor/menu",
          formData,
          { withCredentials: true }
        );
      }

      resetModal();
      fetchMenu();
    } catch (err) {
      console.error("SAVE MENU ERROR:", err.response?.data || err.message);
      alert("Failed to save menu item");
    }
  };

  /* ================= EDIT ================= */
  const editMenu = (item) => {
    setIsEditing(true);
    setEditId(item.id);

    setForm({
      name: item.name,
      price: item.price,
      cuisine: item.cuisine,
      foodType: item.food_type || "veg",
    });

    setPreview(item.image);
    setImageFile(null);
    setShowModal(true);
  };

  /* ================= DELETE ================= */
  const deleteMenu = async (id) => {
    try {
      await axios.delete(
        `http://localhost:5000/api/vendor/menu/${id}`,
        { withCredentials: true }
      );
      fetchMenu();
    } catch (err) {
      console.error("DELETE MENU ERROR:", err);
    }
  };

  const resetModal = () => {
    setShowModal(false);
    setIsEditing(false);
    setEditId(null);
    setForm({ name: "", price: "", cuisine: "", foodType: "veg" });
    setImageFile(null);
    setPreview(null);
  };

  // ✅ FIX 2: safe case-insensitive match
  const filteredMenu = menuList.filter(
    (item) =>
      item.meal_type &&
      item.meal_type.toLowerCase() === activeTab.toLowerCase()
  );

  return (
    <div className="vendor-menu-page">
      <h2>Manage Menu</h2>

      <div className="meal-tabs">
        {["breakfast", "lunch", "dinner"].map((tab) => (
          <button
            key={tab}
            className={activeTab === tab ? "active" : ""}
            onClick={() => setActiveTab(tab)}
          >
            {tab.toUpperCase()}
          </button>
        ))}
      </div>

      <button className="add-btn" onClick={() => setShowModal(true)}>
        ➕ Add Menu Item
      </button>

      <div className="food-grid">
        {filteredMenu.map((item) => (
          <div className="food-card" key={item.id}>
            <img src={item.image} alt={item.name} />

            <div className="food-info">
              <h4>{item.name}</h4>
              <p>₹ {item.price}</p>
              <small>{item.food_type}</small>
              <span className="cuisine-tag">{item.cuisine}</span>
            </div>

            <div className="card-actions">
              <button
                className="edit-btn"
                onClick={() => editMenu(item)}
              >
                ✏️ Edit
              </button>
              <button
                className="delete-btn"
                onClick={() => deleteMenu(item.id)}
              >
                🗑 Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>{isEditing ? "Update Menu" : "Add Menu"}</h3>

            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Food name"
            />

            <input
              name="price"
              type="number"
              value={form.price}
              onChange={handleChange}
              placeholder="Price"
            />

            <input
              name="cuisine"
              value={form.cuisine}
              onChange={handleChange}
              placeholder="Cuisine"
            />

            <select
              name="foodType"
              value={form.foodType}
              onChange={handleChange}
            >
              <option value="veg">Veg</option>
              <option value="non-veg">Non-Veg</option>
            </select>

            <input
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/webp"
              onChange={handleImageChange}
            />
            {preview && <img src={preview} className="preview-img" />}

            <div className="modal-actions">
              <button onClick={saveMenuItem}>
                {isEditing ? "Update" : "Save"}
              </button>
              <button className="cancel-btn" onClick={resetModal}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VendorMenuPage;

