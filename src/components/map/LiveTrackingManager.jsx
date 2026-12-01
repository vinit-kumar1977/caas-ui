
import React, { memo, useEffect, useMemo, useRef } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";

import {
  getRecordPosition,
  normalizePoint,
  getTimestamp,
} from "./mapUtils";

const DEFAULT_COLOR = "#2563eb";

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

  return `hsl(${Math.abs(hash) % 360}, 70%, 45%)`;
}

function getSafeImage(image) {
  if (typeof image !== "string" || !image.trim()) return "";

  try {
    const url = new URL(
      image,
      typeof window !== "undefined"
        ? window.location.origin
        : "https://localhost"
    );

    if (!["http:", "https:"].includes(url.protocol)) return "";

    return url.href;
  } catch {
    return "";
  }
}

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

function normalizeLocations(locations) {
  if (!Array.isArray(locations)) return [];

  return locations
    .map((record) => {
      const currentPoint = normalizePoint(record);

      const position = currentPoint
        ? [currentPoint.lat, currentPoint.lng]
        : getRecordPosition(record);

      if (!validPosition(position)) return null;

      return {
        ...record,
        position: [
          Number(position[0]),
          Number(position[1]),
        ],
        currentPoint,
      };
    })
    .filter(Boolean);
}

/**
 * Canvas renderer for large-scale live tracking.
 *
 * One Canvas element renders all users.
 * No React Leaflet Marker components.
 */
const LiveTrackingManager = memo(function LiveTrackingManager({
  locations = [],
  selectedIds = [],
  onMarkerClick,
  showPopup = true,
  markerSize = 35,
}) {
  const map = useMap();

  const canvasRef = useRef(null);
  const usersRef = useRef([]);
  const selectedRef = useRef(new Set());
  const callbackRef = useRef(onMarkerClick);
  const imageCacheRef = useRef(new Map());
  const frameRef = useRef(null);

  const normalizedLocations = useMemo(
    () => normalizeLocations(locations),
    [locations]
  );

  // Keep callback updated
  useEffect(() => {
    callbackRef.current = onMarkerClick;
  }, [onMarkerClick]);

  // Keep selected IDs updated
  useEffect(() => {
    selectedRef.current = new Set(
      selectedIds.map(String)
    );

    scheduleDraw();
  }, [selectedIds]);

  // Keep latest records available to Canvas
  useEffect(() => {
    usersRef.current = normalizedLocations;

    scheduleDraw();
  }, [normalizedLocations]);

  // Schedule a Canvas drawing frame
  function scheduleDraw() {
    if (frameRef.current !== null) return;

    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = null;
      drawCanvas();
    });
  }

  // Draw all users
  function drawCanvas() {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    const size = map.getSize();
    const dpr = window.devicePixelRatio || 1;

    canvas.style.width = `${size.x}px`;
    canvas.style.height = `${size.y}px`;

    canvas.width = Math.round(size.x * dpr);
    canvas.height = Math.round(size.y * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.clearRect(0, 0, size.x, size.y);

    const selected = selectedRef.current;

    for (const user of usersRef.current) {
      const point = map.latLngToContainerPoint(
        user.position
      );

      // Skip users outside the viewport
      if (
        point.x < -markerSize ||
        point.y < -markerSize ||
        point.x > size.x + markerSize ||
        point.y > size.y + markerSize
      ) {
        continue;
      }

      const isSelected = selected.has(String(user.id));

      const markerSizePx = isSelected
        ? markerSize + 12
        : markerSize;

      const radius = markerSizePx / 2;

      const color = user.color || getColorFromId(user.id);

      const imageUrl = getSafeImage(
        user.image || user.avatar
      );

      // Selection glow
      if (isSelected) {
        ctx.beginPath();
        ctx.arc(
          point.x,
          point.y,
          radius + 5,
          0,
          Math.PI * 2
        );

        ctx.fillStyle = "rgba(34,197,94,0.20)";
        ctx.fill();
      }

      // Marker background
      ctx.beginPath();
      ctx.arc(
        point.x,
        point.y,
        radius,
        0,
        Math.PI * 2
      );

      ctx.fillStyle = color;
      ctx.fill();

      ctx.lineWidth = isSelected ? 3 : 2;
      ctx.strokeStyle = isSelected
        ? "#16a34a"
        : "#ffffff";

      ctx.stroke();

      // Clip avatar or text inside circle
      ctx.save();

      ctx.beginPath();
      ctx.arc(
        point.x,
        point.y,
        radius - 3,
        0,
        Math.PI * 2
      );

      ctx.clip();

      if (imageUrl) {
        let image = imageCacheRef.current.get(imageUrl);

        if (!image) {
          image = new Image();

          imageCacheRef.current.set(imageUrl, image);

          image.onload = () => scheduleDraw();

          image.onerror = () => {
            imageCacheRef.current.delete(imageUrl);
            scheduleDraw();
          };

          image.src = imageUrl;
        }

        if (image.complete && image.naturalWidth > 0) {
          ctx.drawImage(
            image,
            point.x - radius + 3,
            point.y - radius + 3,
            markerSizePx - 6,
            markerSizePx - 6
          );
        } else {
          drawUserText(ctx, user, point, radius, color);
        }
      } else {
        drawUserText(ctx, user, point, radius, color);
      }

      ctx.restore();
    }
  }

  // Draw emoji or initials
  function drawUserText(ctx, user, point, radius, color) {
    const emoji =
      typeof user.icon === "string" &&
      user.icon.length <= 4
        ? user.icon
        : null;

    const text = emoji || getInitials(user.name || user.email);

    ctx.fillStyle = "#ffffff";

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.font = emoji
      ? `${Math.max(15, radius)}px sans-serif`
      : `bold ${Math.max(11, radius - 5)}px sans-serif`;

    ctx.fillText(text, point.x, point.y);
  }

  // Find clicked user
  function handleCanvasClick(event) {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    let nearestUser = null;
    let nearestDistance = Infinity;

    for (const user of usersRef.current) {
      const point = map.latLngToContainerPoint(
        user.position
      );

      const isSelected = selectedRef.current.has(
        String(user.id)
      );

      const radius =
        (isSelected ? markerSize + 12 : markerSize) / 2;

      const distance = Math.hypot(
        x - point.x,
        y - point.y
      );

      if (
        distance <= radius + 4 &&
        distance < nearestDistance
      ) {
        nearestDistance = distance;
        nearestUser = user;
      }
    }

    if (!nearestUser) return;

    callbackRef.current?.(nearestUser);

    if (showPopup) {
      openUserPopup(nearestUser);
    }
  }

  // Popup content is constructed safely using DOM text
  function openUserPopup(user) {
    const container = document.createElement("div");

    container.style.minWidth = "180px";

    const title = document.createElement("strong");

    title.textContent =
      user.name || user.email || "Tracked User";

    container.appendChild(title);

    const details = {
      ID: user.id,
      Phone: user.phone,
      Email: user.email,
      Status: user.status,
      ...(user.currentPoint?.timestamp
        ? {
            "Tracking Time": getTimestamp(
              user.currentPoint.timestamp
            ),
          }
        : {}),
    };

    Object.entries(details).forEach(([key, value]) => {
      if (value == null || value === "") return;

      const row = document.createElement("div");

      row.textContent = `${key}: ${value}`;

      container.appendChild(row);
    });

    L.popup()
      .setLatLng(user.position)
      .setContent(container)
      .openOn(map);
  }

  // Create Canvas overlay
  useEffect(() => {
    const canvas = document.createElement("canvas");

    canvas.style.position = "absolute";
    canvas.style.left = "0";
    canvas.style.top = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.pointerEvents = "auto";
    canvas.style.cursor = "pointer";

    canvasRef.current = canvas;

    // Leaflet overlay pane
    const pane = map.getPane("overlayPane");

    pane.appendChild(canvas);

    canvas.addEventListener("click", handleCanvasClick);

    map.on("move zoom resize", scheduleDraw);

    scheduleDraw();

    return () => {
      canvas.removeEventListener("click", handleCanvasClick);

      map.off("move zoom resize", scheduleDraw);

      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }

      canvas.remove();

      canvasRef.current = null;
    };
  }, [map]);

  // Redraw when marker size changes
  useEffect(() => {
    scheduleDraw();
  }, [markerSize, normalizedLocations, selectedIds]);

  return null;
});

export default LiveTrackingManager;
