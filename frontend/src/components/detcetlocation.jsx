import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { useState } from "react";

const DEFAULT_CENTER = [21.1458, 79.0882];

const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const DetectLocationModal = ({ onClose }) => {
  const [center, setCenter] = useState(DEFAULT_CENTER);
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState("");
  const [search, setSearch] = useState([]);
  const [query, setQuery] = useState("");

  // ✅ Reverse geocode
  const getAddress = async (lat, lng) => {
    try {
      const res = await fetch(
        `http://localhost:5000/api/location/reverse-geocode?lat=${lat}&lng=${lng}`
      );

      const data = await res.json();

      const area =
        data.address?.suburb ||
        data.address?.neighbourhood ||
        data.address?.village ||
        "";

      const city =
        data.address?.city ||
        data.address?.town ||
        data.address?.state_district ||
        "";

      const finalAddress = `${area || "Area"}, ${city}`;

      setAddress(finalAddress);

      localStorage.setItem(
        "USER_LOCATION",
        JSON.stringify({
          lat,
          lng,
          address: finalAddress,
          timestamp: Date.now(),
        })
      );
    } catch {
      setAddress("Location selected");
    }
  };

  // ✅ Detect current location
  const detectLocation = () => {
    setLoading(true);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;

        setCenter([lat, lng]);
        getAddress(lat, lng);
        setLoading(false);
      },
      () => {
        alert("Permission denied");
        setLoading(false);
      },
      { enableHighAccuracy: true }
    );
  };

  // ✅ Map click handler
  const MapEvents = () => {
    useMapEvents({
      click(e) {
        setCenter([e.latlng.lat, e.latlng.lng]);
        getAddress(e.latlng.lat, e.latlng.lng);
      },
    });
    return null;
  };

  // ✅ Search location
  const searchLocation = async (text) => {
    setQuery(text);

    if (!text) {
      setSearch([]);
      return;
    }

    const res = await fetch(
      `http://localhost:5000/api/location/search-location?q=${text}`
    );

    const data = await res.json();
    setSearch(data);
  };

  const confirmLocation = () => {
    onClose();
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.card}>
        <h3>Select your location</h3>

        {/* 🔍 SEARCH */}
        <input
          placeholder="Search your area..."
          style={styles.search}
          value={query}
          onChange={(e) => searchLocation(e.target.value)}
        />

        {search.length > 0 && (
          <div style={{ maxHeight: 150, overflow: "auto", textAlign: "left" }}>
            {search.map((item) => (
              <div
                key={item.place_id}
                style={{ padding: 8, cursor: "pointer" }}
                onClick={() => {
                  const lat = Number(item.lat);
                  const lng = Number(item.lon);
                  setCenter([lat, lng]);
                  getAddress(lat, lng);
                  setSearch([]);
                }}
              >
                {item.display_name}
              </div>
            ))}
          </div>
        )}

        {/* 🗺 MAP */}
        <MapContainer center={center} zoom={15} style={styles.map}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Marker position={center} icon={markerIcon} />
          <MapEvents />
        </MapContainer>

        <p style={{ marginTop: "10px", fontWeight: "500" }}>{address}</p>

        <button style={styles.detectBtn} onClick={detectLocation}>
          {loading ? "Detecting..." : "📍 Use Current Location"}
        </button>

        <button style={styles.confirmBtn} onClick={confirmLocation}>
          Confirm Location
        </button>
      </div>
    </div>
  );
};
const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.35)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999,
  },
  card: {
    background: "#fff",
    padding: "20px",
    width: "380px",
    borderRadius: "16px",
    textAlign: "center",
    boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
  },
  map: {
    width: "100%",
    height: "220px",
    borderRadius: "12px",
    marginTop: "10px",
  },
  search: {
    width: "100%",
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid #ddd",
    marginBottom: "10px",
  },
  detectBtn: {
    marginTop: "12px",
    width: "100%",
    padding: "12px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    fontWeight: "600",
    cursor: "pointer",
  },
  confirmBtn: {
    marginTop: "10px",
    width: "100%",
    padding: "12px",
    background: "#16a34a",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    fontWeight: "600",
    cursor: "pointer",
  },
};


export default DetectLocationModal;
