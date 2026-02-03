// src/utils/api.js
const BASE_URL = "http://localhost:5000";

export const fetchNearbyVendors = async (lat, lng) => {
  const res = await fetch(
    `${BASE_URL}/vendors/nearby?lat=${lat}&lng=${lng}`
  );

  if (!res.ok) {
    throw new Error("Failed to fetch vendors");
  }

  return res.json();
};
