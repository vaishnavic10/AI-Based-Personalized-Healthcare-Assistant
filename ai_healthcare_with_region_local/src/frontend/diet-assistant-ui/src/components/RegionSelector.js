
import React, { useState } from "react";
import { API_BASE_URL } from "../config";

export default function RegionSelector({ onRegionChange }) {
  const [region, setRegion] = useState("");

  const autoDetect = async () => {
    if (!navigator.geolocation) {
      alert("Geolocation not supported");
      return;
    }
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const res = await fetch(`${API_BASE_URL}/reverse_geocode`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lat: pos.coords.latitude, lng: pos.coords.longitude })
      });
      const data = await res.json();
      setRegion(data.city || data.display_name || "Unknown");
      onRegionChange(data.city || data.display_name || "Unknown");
    });
  };

  return (
    <div>
      <label>Region / City:</label>
      <input value={region} onChange={(e) => { setRegion(e.target.value); onRegionChange(e.target.value); }} />
      <button onClick={autoDetect}>Auto-detect region</button>
    </div>
  );
}
