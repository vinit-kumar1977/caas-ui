
import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useMap } from "react-leaflet";

import TrackingPolyline from "./TrackingPolyline";

import {
  getPosition,
  normalizeHistory,
} from "./mapUtils";
import MapMarker from "./MapMarker";

function PlaybackCamera({
  position,
  follow,
}) {
  const map = useMap();
  const previousRef = useRef(null);

  useEffect(() => {
    if (!position) return;

    const previous = previousRef.current;

    if (!previous) {
      map.flyTo(position, 15, {
        duration: 0.5,
      });

      previousRef.current = position;
      return;
    }

    const changed =
      previous[0] !== position[0] ||
      previous[1] !== position[1];

    if (changed && follow) {
      map.panTo(position, {
        animate: false,
      });
    }

    previousRef.current = position;
  }, [position, follow, map]);

  return null;
}

export default function MapPlayback({
  record,
  history = [],
  playbackIndex = 0,
  playing = false,
  speed = 1,
  follow = true,
  showTail = true,
  tailWeight = 5,
  tailOpacity = 0.9,
  markerIcon = "🚶",
  color,
}) {
  const normalizedHistory = useMemo(
    () => normalizeHistory(history),
    [history]
  );

  const safeIndex = Math.max(
    0,
    Math.min(
      playbackIndex,
      normalizedHistory.length - 1
    )
  );

  const currentPositionRef = useRef(null);

  const [animatedPosition, setAnimatedPosition] =
    useState(null);

  const [animatedTrail, setAnimatedTrail] =
    useState([]);

  useEffect(() => {
    if (!normalizedHistory.length) {
      setAnimatedPosition(null);
      setAnimatedTrail([]);
      return;
    }

    const current = normalizedHistory[safeIndex];

    const next =
      normalizedHistory[safeIndex + 1];

    const start = getPosition(current);

    const end = next ? getPosition(next) : start;

    if (!start) return;

    if (!playing || !next || !end) {
      setAnimatedPosition(start);

      const trail = normalizedHistory
        .slice(0, safeIndex + 1)
        .map(getPosition)
        .filter(Boolean);

      setAnimatedTrail(trail);

      currentPositionRef.current = start;

      return;
    }

    let frameId;
    let startTime;

    const duration = Math.max(
      100,
      1000 / Math.max(0.1, speed)
    );

    const animate = (time) => {
      if (startTime == null) {
        startTime = time;
      }

      const elapsed = time - startTime;

      const progress = Math.min(
        elapsed / duration,
        1
      );

      const lat =
        start[0] +
        (end[0] - start[0]) * progress;

      const lng =
        start[1] +
        (end[1] - start[1]) * progress;

      const position = [lat, lng];

      setAnimatedPosition(position);

      const baseTrail = normalizedHistory
        .slice(0, safeIndex + 1)
        .map(getPosition)
        .filter(Boolean);

      setAnimatedTrail([
        ...baseTrail,
        position,
      ]);

      currentPositionRef.current = position;

      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      }
    };

    frameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [
    normalizedHistory,
    safeIndex,
    playing,
    speed,
  ]);

  if (!record || !animatedPosition) {
    return null;
  }

  return (
    <>
      {/* PLAYBACK TRAIL */}
      <TrackingPolyline
        positions={animatedTrail}
        show={showTail}
        color={color || record.color || "#2563eb"}
        weight={tailWeight}
        opacity={tailOpacity}
      />

      {/* PLAYBACK MARKER */}
      <MapMarker
        id={record.id}
        position={animatedPosition}
        name={record.name || record.email}
        image={record.image || record.avatar}
        icon={record.icon || markerIcon}
        color={color || record.color}
        selected
        showPopup
        popupContent={{
          ...(record.phone
            ? { phone: record.phone }
            : {}),
          ...(record.email
            ? { email: record.email }
            : {}),
          trackingTimestamp:
            normalizedHistory[safeIndex]?.timestamp,
        }}
      />

      {/* CAMERA */}
      <PlaybackCamera
        position={animatedPosition}
        follow={follow}
      />
    </>
  );
}
