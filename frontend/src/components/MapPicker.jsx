import { useEffect, useState } from "react";
import { GoogleMap, Marker, LoadScript } from "@react-google-maps/api";

const MapPicker = ({ onSelect }) => {
  const [position, setPosition] = useState(null);

  // ✅ AUTO DETECT USER LOCATION
  useEffect(() => {
    if (!navigator.geolocation) {
      alert("Geolocation not supported");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };

        setPosition(coords);
        onSelect(coords); // auto confirm
      },
      (err) => {
        console.error("Location error:", err);
        alert("Please enable location access");
      }
    );
  }, [onSelect]);

  // ✅ Allow user to adjust location manually
  const handleMapClick = (e) => {
    const coords = {
      lat: e.latLng.lat(),
      lng: e.latLng.lng(),
    };

    setPosition(coords);
    onSelect(coords);
  };

  return (
    <LoadScript googleMapsApiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}>
      {position ? (
        <GoogleMap
          mapContainerStyle={{ width: "100%", height: "400px" }}
          center={position}
          zoom={16}
          onClick={handleMapClick}
        >
          <Marker position={position} />
        </GoogleMap>
      ) : (
        <p>Detecting your location...</p>
      )}
    </LoadScript>
  );
};

export default MapPicker;
