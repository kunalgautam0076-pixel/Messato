import { useEffect, useState } from "react";
import { GoogleMap, Marker } from "@react-google-maps/api";
import socket from "../socket";

const OrderTracking = ({ orderId, vendorLat, vendorLng }) => {
  const [location, setLocation] = useState(
    vendorLat && vendorLng
      ? { lat: Number(vendorLat), lng: Number(vendorLng) }
      : null
  );

  useEffect(() => {
    if (!orderId) return;

    socket.emit("joinOrderRoom", orderId);

    const handleTracking = (data) => {
      setLocation({
        lat: data.lat,
        lng: data.lng,
      });
    };

    socket.on(`track_${orderId}`, handleTracking);

    return () => {
      socket.off(`track_${orderId}`, handleTracking);
    };
  }, [orderId]);

  if (!location) {
  return (
    <p className="info">
      📡 Waiting for vendor to start delivery…
    </p>
  );
}


  return (
    <GoogleMap
      center={location}
      zoom={15}
      mapContainerStyle={{
        width: "100%",
        height: "300px",
        borderRadius: "10px",
      }}
    >
      <Marker position={location} />
    </GoogleMap>
  );
};

export default OrderTracking;
