
import React, { useMemo } from "react";
import { Marker, Popup } from "react-leaflet";
import L from "leaflet";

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

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => {
    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return map[char];
  });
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

function getSafeImage(image) {
  if (typeof image !== "string" || !image.trim()) {
    return "";
  }

  try {
    const url = new URL(image, window.location.origin);

    if (!["http:", "https:"].includes(url.protocol)) {
      return "";
    }

    return url.href;
  } catch {
    return "";
  }
}

function createMarkerIcon({
  name,
  image,
  icon,
  color,
  selected,
}) {
  const imageUrl = getSafeImage(image);

  const generateColor = () =>
    `#${Math.floor(Math.random() * 16777215)
      .toString(16)
      .padStart(6, "0")}`;

  const markerColor = color || generateColor();

  const markerSize = selected ? 48 : 35;
  const innerSize = selected ? 42 : 31;

  const avatar = imageUrl
    ? `
      <img
        src="${escapeHtml(imageUrl)}"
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
        background:${escapeHtml(markerColor)};
        color:white;
        font-size:${selected ? "28px" : "23px"};
        font-weight:700;
      ">
        ${escapeHtml(icon || getInitials(name))}
      </div>
    `;

  const html = `
    <div style="
      display:flex;
      flex-direction:column;
      align-items:center;
      width:${markerSize}px;
      position:relative;
    ">
      <div style="
        width:${markerSize}px;
        height:${markerSize}px;
        border-radius:50% 50% 50% 0;
        transform:rotate(-45deg);
        box-shadow:${
          selected
            ? "0 0 0 6px rgba(34,197,94,.20), 0 4px 12px rgba(0,0,0,.30)"
            : "0 3px 8px rgba(0,0,0,.2)"
        };
        display:flex;
        background:${selected ? "#16a34a" : markerColor};
        align-items:center;
        justify-content:center;
        transition:all .2s ease;
        border:${selected ? "3px solid #15803d" : "0"};
      ">
        <div style="
          transform:rotate(45deg);
          width:${innerSize}px;
          height:${innerSize}px;
          overflow:hidden;
          border-radius:50%;
        ">
          ${avatar}
        </div>
      </div>

      ${
        selected
          ? `
            <div style="
              position:absolute;
              bottom:-5px;
              width:8px;
              height:8px;
              border-radius:50%;
              background:#16a34a;
              border:2px solid white;
              box-shadow:0 1px 4px rgba(0,0,0,.25);
            "></div>
          `
          : ""
      }
    </div>
  `;

  return L.divIcon({
    className: `tracking-marker ${selected ? "tracking-marker-selected" : ""}`,
    html,
    iconSize: [markerSize + 20, markerSize + 30],
    iconAnchor: [(markerSize + 20) / 2, (markerSize + 30) / 2],
    popupAnchor: [0, selected ? -30 : -20],
  });
}

export default function TrackingMapMarker({
  position,
  name,
  image,
  icon = "🚶",
  color,
  selected = false,
  showPopup = true,
  popupContent = {},
  onClick,
}) {
  if (!validPosition(position)) {
    return null;
  }

  const markerIcon = useMemo(
    () =>
      createMarkerIcon({
        name,
        image,
        icon,
        color,
        selected,
      }),
    [
      name,
      image,
      icon,
      color,
      selected,
    ]
  );

  return (
    <Marker
      position={[Number(position[0]), Number(position[1])]}
      icon={markerIcon}
      eventHandlers={{
        click: onClick,
      }}
      zIndexOffset={selected ? 1000 : 0}
    >
      {showPopup && Object.entries(popupContent).length > 0 && (
        <Popup>
          <div className="w-[170px] max-w-full overflow-hidden">
            {Object.entries(popupContent).map(([key, value]) => {
              if (["color", "history", "id"].includes(key)) return null;

              return (
                <div key={key} className="text-[10px] text-gray-600">
                  <span className="font-semibold">{key}: </span>
                  <span>
                    {Array.isArray(value)
                      ? JSON.stringify(value)
                      : value}
                  </span>
                </div>
              );
            })}
          </div>
        </Popup>
      )}
    </Marker>
  );
}
