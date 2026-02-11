import { useNavigate } from "react-router-dom";
import { useState } from "react";
import "./location.css";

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
        const { latitude, longitude } = pos.coords;

        // ✅ ALWAYS VALID BASE LOCATION
        let address = "Current Location";

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
            {
              headers: {
                "User-Agent": "TiffinApp/1.0",
              },
            }
          );

          if (res.ok) {
            const data = await res.json();
            const addr = data.address || {};

            // 🔥 BETTER PRIORITY ORDER
            const landmark =
              addr.amenity ||
              addr.tourism ||
              addr.shop ||
              addr.office ||
              "";

            const building =
              addr.building ||
              addr.house_name ||
              addr.house ||
              "";

            const road =
              addr.road ||
              addr.residential ||
              "";

            const area =
              addr.neighbourhood ||
              addr.suburb ||
              addr.village ||
              "";

            const city =
              addr.city ||
              addr.town ||
              addr.state_district ||
              addr.state ||
              "";

            address = [
              landmark,
              building,
              road,
              area,
              city
            ].filter(Boolean).join(", ");
          }
        } catch (e) {
          console.warn("Reverse geocode failed, using GPS only"+e);
        }

        // ✅ SINGLE SOURCE OF TRUTH
        const locationData = {
          lat: latitude,
          lng: longitude,
          address,
          isDetected: true, // 🔥 IMPORTANT FLAG
          timestamp: Date.now(),
        };

        localStorage.setItem(
          "USER_LOCATION",
          JSON.stringify(locationData)
        );

        // Save to DB (non-blocking)
        const token = localStorage.getItem("token");
        if (token) {
          fetch("http://localhost:5000/api/user/update-location", {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ location: address }),
          });
        }

        navigate("/user-dashboard", { replace: true });
      },
      (error) => {
        console.error("GPS error", error);
        alert("Unable to access location");
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  return (
    <div className="explore-wrapper">
      <section className="map-section sl-overlay">
        <iframe
          title="google-map"
          className="dashboard-map"
          src="https://www.google.com/maps?q=21.1458,79.0882&z=13&output=embed"
          loading="lazy"
        />

        <div className="sl-card floating-location-card">
          <h2>Select your location</h2>

          <button
            className="sl-button"
            onClick={detectLocation}
            disabled={loading}
          >
            {loading ? "Detecting..." : "📍 Detect Location"}
          </button>
        </div>
      </section>
    </div>
  );
};

export default SelectLocation;
