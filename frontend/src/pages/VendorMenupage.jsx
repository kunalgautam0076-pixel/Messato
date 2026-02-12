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
    latitude: "",
    longitude: "",
  });

  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);

  // 🔥 ADD: location names map (menuId → address)
  const [locationNames, setLocationNames] = useState({});



  

  /* =================================================
     🔹 REVERSE GEOCODING (LAT/LONG → PLACE NAME)
  ================================================= */
  const getLocationName = async (lat, lng) => {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=en`
    );
    const data = await res.json();

    const address = data.address || {};

    const area =
      address.suburb ||
      address.neighbourhood ||
      address.village ||
      address.hamlet ||
      "";

    const city =
      address.city ||
      address.town ||
      address.municipality ||
      address.county ||
      "";

    if (area && city) return `${area}, ${city}`;
    if (city) return city;

    return `${lat}, ${lng}`;
  } catch (err) {
    return `${lat}, ${lng}`;
  }
};



  /* ================= FETCH MENU ================= */

  
 const fetchMenu = async () => {
  try {
    const token = localStorage.getItem("vendorToken");

    if (!token) {
      console.warn("Vendor token missing");
      return;
    }

    const res = await axios.get(
      "http://localhost:5000/api/vendor/menu",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const normalized = (Array.isArray(res.data) ? res.data : []).map(
      (item) => ({
        ...item,
        latitude:
          item.latitude ??
          item.lat ??
          item.vendor_latitude ??
          "",
        longitude:
          item.longitude ??
          item.lng ??
          item.vendor_longitude ??
          "",
      })
    );

    setMenuList(normalized);

    const locMap = {};
    for (let item of normalized) {
      if (item.latitude && item.longitude) {
        locMap[item.id] = await getLocationName(
          item.latitude,
          item.longitude
        );
      }
    }
    setLocationNames(locMap);
  } catch (err) {
    console.error("FETCH MENU ERROR:", err.response || err);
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

  /* ================= GEO LOCATION ================= */
  const getCurrentLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((prev) => ({
          ...prev,
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        }));
      },
      () => alert("Location access denied")
    );
  };

  /* ================= SAVE / UPDATE ================= */
  const saveMenuItem = async () => {
  try {
    // 🔐 TOKEN CHECK (VERY IMPORTANT)
    const token = localStorage.getItem("vendorToken");

    if (!token) {
      alert("Session expired. Please login again.");
      return;
    }

    // 📦 FORM DATA
    const formData = new FormData();
    formData.append("name", form.name);
    formData.append("price", form.price);
    formData.append("cuisine", form.cuisine);
    formData.append("foodType", form.foodType);   // ✅ BACKEND MATCH
    formData.append("mealType", activeTab);
    formData.append("latitude", form.latitude);
    formData.append("longitude", form.longitude);

    if (imageFile) {
      formData.append("image", imageFile);
    }

    // ✏️ UPDATE MENU
    if (isEditing) {
      await axios.put(
        `http://localhost:5000/api/vendor/menu/${editId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
    }
    // ➕ ADD MENU
    else {
      await axios.post(
        "http://localhost:5000/api/vendor/menu",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
    }

    // ✅ SUCCESS FLOW
    resetModal();
    fetchMenu();
  } catch (err) {
    console.error("SAVE MENU ERROR:", err.response?.data || err.message);
    alert(err.response?.data?.message || "Failed to save menu item");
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
      latitude: item.latitude || "",
      longitude: item.longitude || "",
    });

    setPreview(item.image);
    setImageFile(null);
    setShowModal(true);
  };

  /* ================= DELETE ================= */
  const deleteMenu = async (id) => {
    try {
      const token = localStorage.getItem("vendorToken");

await axios.delete(
  `http://localhost:5000/api/vendor/menu/${id}`,
  {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }
);

      fetchMenu();
    } catch (err) {
      console.error("DELETE MENU ERROR:", err);
    }
  };

  /* ================= RESET ================= */
  const resetModal = () => {
    setShowModal(false);
    setIsEditing(false);
    setEditId(null);
    setForm({
      name: "",
      price: "",
      cuisine: "",
      foodType: "veg",
      latitude: "",
      longitude: "",
    });
    setImageFile(null);
    setPreview(null);
  };

  

  // ✅ safe filter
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
  <img src={item.image} alt={item.name} className="food-img" />

  <div className="food-body">
    <h4 className="food-title">{item.name}</h4>

    <div className="food-meta">
      <span className="food-price">₹ {item.price}</span>
      <span className="food-cuisine">{item.cuisine}</span>
    </div>

    <div className="food-type">{item.food_type}</div>

    {locationNames[item.id] && (
      <div className="food-location">
        📍 {locationNames[item.id]}
      </div>
    )}

    <a
      href={`https://www.google.com/maps?q=${item.latitude},${item.longitude}`}
      target="_blank"
      rel="noopener noreferrer"
      className="map-link"
    >
      View on Map
    </a>

    <div className="card-actions">
      <button className="edit-btn" onClick={() => editMenu(item)}>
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
</div>

        ))}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>{isEditing ? "Update Menu" : "Add Menu"}</h3>

            <input name="name" value={form.name} onChange={handleChange} placeholder="Food name" />
            <input name="price" type="number" value={form.price} onChange={handleChange} placeholder="Price" />
            <input name="cuisine" value={form.cuisine} onChange={handleChange} placeholder="Cuisine" />
            <input name="latitude" value={form.latitude} onChange={handleChange} placeholder="Latitude" />
            <input name="longitude" value={form.longitude} onChange={handleChange} placeholder="Longitude" />

            <button type="button" onClick={getCurrentLocation}>
              📍 Use Current Location
            </button>

            <select name="foodType" value={form.foodType} onChange={handleChange}>
              <option value="veg">Veg</option>
              <option value="non-veg">Non-Veg</option>
            </select>

            <input type="file" onChange={handleImageChange} />
            {preview && <img src={preview} className="preview-img" />}

            <div className="modal-actions">
              <button onClick={saveMenuItem}>{isEditing ? "Update" : "Save"}</button>
              <button className="cancel-btn" onClick={resetModal}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VendorMenuPage;
