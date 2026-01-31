import { useState } from "react";
import { useNavigate } from "react-router-dom";
import MapPicker from "../components/MapPicker";

const Location = () => {
  const [location, setLocation] = useState(null);
  const navigate = useNavigate();

  const handleContinue = () => {
    localStorage.setItem("userLocation", JSON.stringify(location));
    navigate("/user-dashboard");
  };

  return (
    <div>
      <h2>Confirm your location</h2>

      <MapPicker onSelect={setLocation} />

      <button disabled={!location} onClick={handleContinue}>
        Continue
      </button>
    </div>
  );
};

export default Location;
