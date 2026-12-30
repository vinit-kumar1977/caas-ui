
import React, { useMemo } from "react";
import { Polyline } from "react-leaflet";
import TrackingMapMarker from "./TrackingMapMarker";

function normalizePoint(point) {
  if (!point) return null;

  const lat = Number(point.latitude ?? point.lat);
  const lng = Number(point.longitude ?? point.lng);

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

  return {
    latitude: lat,
    longitude: lng,
    timestamp:
      point.timestamp ??
      point.recordedAt ??
      point.createdAt ??
      null,
  };
}

export default function PlaybackLayer({
  currentPoint,
  playbackTrail = [],
  color = "#2563eb",
  name = "Playback",
  enabled = true,
}) {
  const normalizedTrail = useMemo(() => {
    if (!Array.isArray(playbackTrail)) return [];

    return playbackTrail
      .map(normalizePoint)
      .filter(Boolean);
  }, [playbackTrail]);

  const current = normalizePoint(currentPoint);

  if (!enabled) return null;

  return (
    <>
      {normalizedTrail.length > 1 && (
        <Polyline
          positions={normalizedTrail.map((point) => [
            point.latitude,
            point.longitude,
          ])}
          pathOptions={{
            color,
            weight: 5,
            opacity: 0.85,
          }}
        />
      )}

      {current && (
        <TrackingMapMarker
          location={{
            id: "playback-marker",
            name,
            latitude: current.latitude,
            longitude: current.longitude,
            timestamp: current.timestamp,
            color,
            icon: "▶",
            isPlayback: true,
          }}
          selected
        />
      )}
    </>
  );
}
