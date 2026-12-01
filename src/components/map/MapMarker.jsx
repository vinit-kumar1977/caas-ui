
import React, { memo, useMemo } from "react";
import { Marker, Popup } from "react-leaflet";
import L from "leaflet";

import { getTimestamp } from "./mapUtils";

function validPosition(position) {
  return (
    Array.isArray(position) &&
    position.length === 2 &&
    Number.isFinite(Number(position[0])) &&
    Number.isFinite(Number(position[1])) &&
    Number(position[0]) >= -90 &&
    Number(position[0]) <= 90 &&
    Number(position[1]) >= -180 &&
    Number(position[1]) <= 180
  );
}

function getInitials(name) {
  return String(name || "Location")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

function getColorFromId(id) {
  const value = String(id || "location");

  let hash = 0;

  for (let i = 0; i < value.length; i++) {
    hash = value.charCodeAt(i) + ((hash << 5) - hash);
  }

  const hue = Math.abs(hash) % 360;

  return `hsl(${hue}, 70%, 45%)`;
}

function getSafeImage(image) {
  if (typeof image !== "string" || !image.trim()) {
    return "";
  }

  try {
    const url = new URL(
      image,
      typeof window !== "undefined"
        ? window.location.origin
        : "https://localhost"
    );

    if (!["http:", "https:"].includes(url.protocol)) {
      return "";
    }

    return url.href;
  } catch {
    return "";
  }
}

function createMarkerIcon({
  id,
  name,
  image,
  icon,
  color,
  selected,
  size,
}) {
  const imageUrl = getSafeImage(image);

  const markerColor = color || getColorFromId(id);

  const markerSize = selected ? size + 12 : size;
  const innerSize = selected ? markerSize - 6 : markerSize - 4;

  const avatar = imageUrl
    ? `
      <img
        src="${imageUrl}"
        alt=""
        style="
          width:100%;
          height:100%;
          object-fit:cover;
          border-radius:50%;
        "
      />
    `
    : `
      <div style="
        width:100%;
        height:100%;
        display:flex;
        align-items:center;
        justify-content:center;
        border-radius:50%;
        background:${markerColor};
        color:white;
        font-size:${selected ? "24px" : "20px"};
        font-weight:700;
      ">
        ${icon || getInitials(name)}
      </div>
    `;

  const html = `
    <div style="
      width:${markerSize}px;
      height:${markerSize}px;
      position:relative;
      display:flex;
      align-items:center;
      justify-content:center;
    ">
      <div style="
        width:${markerSize}px;
        height:${markerSize}px;
        border-radius:50%;
        background:${markerColor};
        display:flex;
        align-items:center;
        justify-content:center;
        box-shadow:${
          selected
            ? "0 0 0 5px rgba(34,197,94,.20), 0 4px 12px rgba(0,0,0,.30)"
            : "0 3px 8px rgba(0,0,0,.25)"
        };
        border:${selected ? "3px solid #16a34a" : "2px solid white"};
      ">
        <div style="
          width:${innerSize}px;
          height:${innerSize}px;
          border-radius:50%;
          overflow:hidden;
        ">
          ${avatar}
        </div>
      </div>
    </div>
  `;

  return L.divIcon({
    className: "tracking-marker",
    html,
    iconSize: [markerSize, markerSize],
    iconAnchor: [markerSize / 2, markerSize / 2],
    popupAnchor: [0, -markerSize / 2],
  });
}

const MapMarker = memo(function MapMarker({
  position,
  id,
  name,
  image,
  icon = "🚶",
  color,
  selected = false,
  showPopup = true,
  popupContent = {},
  onClick,
  markerSize = 35,
}) {
  const valid = validPosition(position);

  const markerIcon = useMemo(() => {
    if (!valid) return null;

    return createMarkerIcon({
      id,
      name,
      image,
      icon,
      color,
      selected,
      size: markerSize,
    });
  }, [
    valid,
    id,
    name,
    image,
    icon,
    color,
    selected,
    markerSize,
  ]);

  if (!valid || !markerIcon) {
    return null;
  }

  const details = {
    ...(name ? { name } : {}),
    ...popupContent,
  };

  return (
    <Marker
      position={[Number(position[0]), Number(position[1])]}
      icon={markerIcon}
      eventHandlers={{
        click: onClick,
      }}
      zIndexOffset={selected ? 1000 : 0}
    >
      {showPopup && Object.keys(details).length > 0 && (
        <Popup>
          <div className="w-[220px] max-w-full space-y-1 overflow-hidden">
            {Object.entries(details).map(([key, value]) => {
              if (
                value == null ||
                ["history", "color", "trackingTrail"].includes(key)
              ) {
                return null;
              }

              let displayValue = value;

              if (key === "trackingTimestamp") {
                displayValue = getTimestamp(value);
              } else if (typeof value === "object") {
                displayValue = JSON.stringify(value);
              } else if (typeof value === "boolean") {
                displayValue = value ? "Yes" : "No";
              }

              return (
                <div
                  key={key}
                  className="break-words text-[11px] text-gray-600"
                >
                  <span className="font-semibold capitalize">
                    {key.replace(/([A-Z])/g, " $1")}:{" "}
                  </span>

                  <span>{String(displayValue)}</span>
                </div>
              );
            })}
          </div>
        </Popup>
      )}
    </Marker>
  );
});

export default MapMarker;
