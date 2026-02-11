import { GoogleMap, Marker } from "@react-google-maps/api";
import { useState } from "react";

const DEFAULT_CENTER = { lat: 21.1458, lng: 79.0882 }; // Nagpur default

const DetectLocationModal = ({ onClose }) => {
  const [loading, setLoading] = useState(false);
  const [center, setCenter] = useState(DEFAULT_CENTER);

  const detectLocation = () => {
    setLoading(true);

    if (!navigator.geolocation) {
      alert("Geolocation not supported");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;

        setCenter({ lat: latitude, lng: longitude });

        // Reverse geocode (OSM – free)
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
        );
        const data = await res.json();

        const addr = data.address || {};
        const address = `${addr.neighbourhood || addr.suburb || "Area"}, ${
          addr.city || addr.state || ""
        }`;

        // Save location
        localStorage.setItem(
          "USER_LOCATION",
          JSON.stringify({
            lat: latitude,
            lng: longitude,
            address,
            timestamp: Date.now(),
          })
        );

        onClose(); // ✅ close popup
      },
      () => {
        alert("Location permission denied");
        setLoading(false);
      },
      { enableHighAccuracy: true }
    );
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.card}>
        <h3>Select your location</h3>
        <p>We’ll show nearby tiffin services</p>

        {/* Google Map */}
        <GoogleMap
          center={center}
          zoom={14}
          mapContainerStyle={{
            width: "100%",
            height: "220px",
            borderRadius: "12px",
          }}
        >
          <Marker position={center} />
        </GoogleMap>

        <button
          style={styles.button}
          onClick={detectLocation}
          disabled={loading}
        >
          📍 Detect Location
        </button>
      </div>
    </div>
  );
};

export default DetectLocationModal;

/* ---------------- STYLES ---------------- */

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 9999,
  },

  card: {
    background: "#fff",
    padding: "22px",
    width: "360px",
    borderRadius: "18px",
    boxShadow: "0 20px 45px rgba(37, 99, 235, 0.25)",
    textAlign: "center",
  },

  button: {
    marginTop: "16px",
    width: "100%",
    padding: "12px",
    background: "linear-gradient(135deg, #2563eb, #1e40af)",
    border: "none",
    color: "#fff",
    borderRadius: "10px",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
  },
};
