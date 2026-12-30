
import React, { memo } from "react";
import { Polyline } from "react-leaflet";

function TrackingPolyline({
  positions = [],
  color = "#2563eb",
  weight = 5,
  opacity = 0.9,
  show = true,
}) {
  if (!show || positions.length < 2) {
    return null;
  }

  return (
    <Polyline
      positions={positions}
      pathOptions={{
        color,
        weight,
        opacity,
        lineCap: "round",
        lineJoin: "round",
      }}
    />
  );
}

export default memo(TrackingPolyline);
