import { MapContainer, TileLayer, Marker } from "react-leaflet";
import { useNavigate } from "react-router-dom";
import "leaflet/dist/leaflet.css";
import { useState } from "react";

const SelectLocation = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const detectLocation = () => {
    setLoading(true);

    if (!navigator.geolocation) {
      alert("Geolocation not supported");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;

          // 🌍 reverse geocode (✅ FIXED: via backend proxy)
          const res = await fetch(
            `http://localhost:5000/api/map/reverse?lat=${latitude}&lon=${longitude}`,
            {
              credentials: "include",
            }
          );

          if (!res.ok) {
            throw new Error("Reverse geocoding failed");
          }

          const data = await res.json();

          const addr = data.address || {};
          const address = `${addr.neighbourhood || addr.suburb || addr.village || "Area"}, ${
            addr.city || addr.town || addr.state || ""
          }`;

          const locationData = {
            lat: latitude,
            lng: longitude,
            address,
            timestamp: Date.now(),
          };

          // ✅ SAVE ONCE (SINGLE SOURCE)
          localStorage.setItem(
            "USER_LOCATION",
            JSON.stringify(locationData)
          );

          // ✅ SAVE TO DATABASE
          const token = localStorage.getItem("token");
          await fetch("http://localhost:5000/api/user/update-location", {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ location: address }),
          });

          // ✅ GO TO DASHBOARD
          navigate("/user-dashboard", { replace: true });
        } catch (err) {
          console.error(err);
          alert("Failed to detect location");
          setLoading(false);
        }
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
        <h2>Select your location</h2>
        <p>We’ll show nearby tiffin services within 1 km</p>

        <MapContainer
          center={[21.1458, 79.0882]}
          zoom={13}
          style={{ height: "200px", width: "100%", borderRadius: "10px" }}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Marker position={[21.1458, 79.0882]} />
        </MapContainer>

        <button
          style={styles.button}
          onClick={detectLocation}
          disabled={loading}
          onMouseEnter={(e) =>
            (e.currentTarget.style.transform = "translateY(-2px)")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.transform = "translateY(0)")
          }
        >
          📍 {loading ? "Detecting..." : "Detect Location"}
        </button>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(135deg, #e0ecff, #f5f9ff)",
  },

  card: {
    background: "rgba(255, 255, 255, 0.9)",
    padding: "22px",
    width: "360px",
    borderRadius: "18px",
    boxShadow: "0 20px 45px rgba(37, 99, 235, 0.18)",
    textAlign: "center",
    backdropFilter: "blur(10px)",
  },

  button: {
    marginTop: "18px",
    width: "100%",
    padding: "12px",
    background: "linear-gradient(135deg, #2563eb, #1e40af)",
    border: "none",
    color: "#fff",
    borderRadius: "10px",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.3s ease",
    boxShadow: "0 10px 20px rgba(37, 99, 235, 0.35)",
  },
};

export default SelectLocation;
