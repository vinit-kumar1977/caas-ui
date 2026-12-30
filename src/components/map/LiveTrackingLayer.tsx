
import React from "react";
import TrackingMapMarker from "./TrackingMapMarker";

export default function LiveTrackingLayer({
  locations = [],
  selectedIds = [],
  excludeIds = [],
  onSelect,
}) {
  if (!Array.isArray(locations)) return null;

  return (
    <>
      {locations.map((location) => {
        if (!location || location.id == null) return null;

        const excluded = excludeIds.some(
          (id) => String(id) === String(location.id)
        );

        if (excluded) return null;

        const lat = Number(location.latitude);
        const lng = Number(location.longitude);

        if (
          !Number.isFinite(lat) ||
          !Number.isFinite(lng) ||
          lat < -90 ||
          lat > 90 ||
          lng < -180 ||
          lng > 180
        ) {
          return null;
        }

        const selected = selectedIds.some(
          (id) => String(id) === String(location.id)
        );

        return (
          <TrackingMapMarker
            key={location.id}
            location={{
              ...location,
              latitude: lat,
              longitude: lng,
            }}
            selected={selected}
            onClick={() => onSelect?.(location.id)}
          />
        );
      })}
    </>
  );
}
