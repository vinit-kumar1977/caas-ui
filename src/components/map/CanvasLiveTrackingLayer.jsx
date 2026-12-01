
import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";

const DEFAULT_COLOR = "#2563eb";

function isValidLocation(user) {
  const lat = Number(user.latitude ?? user.lat);
  const lng = Number(user.longitude ?? user.lng);

  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

function getPosition(user) {
  return [
    Number(user.latitude ?? user.lat),
    Number(user.longitude ?? user.lng),
  ];
}

export default function CanvasLiveTrackingLayer({
  locations = [],
  selectedId = null,
  onMarkerClick,
  radius = 5,
}) {
  const map = useMap();

  const markersRef = useRef(new Map());
  const rendererRef = useRef(null);
  const usersRef = useRef(new Map());

  const clickCallbackRef = useRef(onMarkerClick);

  useEffect(() => {
    clickCallbackRef.current = onMarkerClick;
  }, [onMarkerClick]);

  // Initialize Canvas renderer
  useEffect(() => {
    const renderer = L.canvas({ padding: 0.5 });

    renderer.addTo(map);
    rendererRef.current = renderer;

    return () => {
      markersRef.current.forEach((marker) => {
        map.removeLayer(marker);
      });

      markersRef.current.clear();

      map.removeLayer(renderer);
      rendererRef.current = null;
    };
  }, [map]);

  // Synchronize locations
  useEffect(() => {
    const renderer = rendererRef.current;

    if (!renderer) return;

    const incoming = new Map();

    locations.forEach((user) => {
      if (!user?.id || !isValidLocation(user)) return;

      incoming.set(String(user.id), user);
    });

    usersRef.current = incoming;

    // Remove deleted users
    markersRef.current.forEach((marker, id) => {
      if (!incoming.has(id)) {
        map.removeLayer(marker);
        markersRef.current.delete(id);
      }
    });

    // Add or update markers
    incoming.forEach((user, id) => {
      const position = getPosition(user);

      let marker = markersRef.current.get(id);

      if (!marker) {
        marker = L.circleMarker(position, {
          renderer,
          radius,
          color: user.color || DEFAULT_COLOR,
          fillColor: user.color || DEFAULT_COLOR,
          fillOpacity: 1,
          weight: 1,
        });

        marker.on("click", () => {
          const latestUser = usersRef.current.get(id);
          if (latestUser) {
            clickCallbackRef.current?.(latestUser);
          }
        });

        marker.bindPopup(() => {
          const container = document.createElement("div");

          const name = document.createElement("strong");
          name.textContent = user.name || "Unknown User";

          container.appendChild(name);

          const userId = document.createElement("div");
          userId.textContent = `ID: ${user.id}`;

          container.appendChild(userId);

          return container;
        });

        marker.addTo(map);

        markersRef.current.set(id, marker);
      } else {
        marker.setLatLng(position);

        marker.setStyle({
          color: user.color || DEFAULT_COLOR,
          fillColor: user.color || DEFAULT_COLOR,
        });
      }
    });
  }, [locations, map, radius]);

  // Highlight selected marker
  useEffect(() => {
    markersRef.current.forEach((marker, id) => {
      const isSelected = String(selectedId) === id;

      marker.setStyle({
        radius: isSelected ? radius + 3 : radius,
        weight: isSelected ? 3 : 1,
        fillOpacity: 1,
      });

      if (isSelected) {
        marker.bringToFront();
      }
    });
  }, [selectedId, radius]);

  return null;
}
