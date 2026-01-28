
import { useEffect, useState } from "react";
// import L from "leaflet";
// import "leaflet/dist/leaflet.css";

export default function AddressTracking() {
  const [address, setAddress] = useState("");
  const [map, setMap] = useState(null);

  const findAddress = async () => {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${address}`
    );
    const data = await res.json();

    if (!data.length) {
      alert("Address not found");
      return;
    }

    const lat = data[0].lat;
    const lon = data[0].lon;

    if (!map) {
      const newMap = L.map("map").setView([lat, lon], 15);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(newMap);
      L.marker([lat, lon]).addTo(newMap).bindPopup(address).openPopup();
      setMap(newMap);
    } else {
      map.setView([lat, lon], 15);
      L.marker([lat, lon]).addTo(map).bindPopup(address).openPopup();
    }
  };

  return (
    <div>
      <input
        placeholder="Enter delivery address"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        style={{ width: "100%", padding: "12px" }}
      />

      <button onClick={findAddress} style={{ margin: "10px 0" }}>
        Track Address
      </button>

      <div id="map" style={{ height: "400px" }}></div>
    </div>
  );
}
