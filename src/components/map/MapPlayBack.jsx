import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  ZoomControl,
  useMap,
} from "react-leaflet";
import L from "leaflet";

import {
  Layers,
  LocateFixed,
  RotateCcw,
  Maximize2,
  Minimize2,
  X,
  Check,
} from "lucide-react";

import "leaflet/dist/leaflet.css";
import TrackingMapMarker from "./TrackingMapMarker";
import MAP_LAYERS from "./MapLayer";

const DEFAULT_CENTER = [20.5937, 78.9629];

const validPosition = (position) => {
  if (!Array.isArray(position) || position.length < 2) {
    return false;
  }

  const lat = Number(position[0]);
  const lng = Number(position[1]);

  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
};

const normalizePoint = (point) => {
  if (!point) return null;

  const lat = Number(point.latitude ?? point.lat);
  const lng = Number(point.longitude ?? point.lng);

  if (!validPosition([lat, lng])) return null;

  const rawTimestamp =
    point.timestamp ??
    point.recordedAt ??
    point.createdAt ??
    point.updatedAt;

  const timestamp =
    typeof rawTimestamp === "number"
      ? rawTimestamp
      : rawTimestamp
        ? new Date(rawTimestamp).getTime()
        : null;

  return {
    ...point,
    lat,
    lng,
    latitude: lat,
    longitude: lng,
    timestamp,
  };
};

const normalizeHistory = (history = []) => {
  if (!Array.isArray(history)) return [];

  return history
    .map(normalizePoint)
    .filter(Boolean)
    .sort((a, b) => {
      if (a.timestamp == null || b.timestamp == null) return 0;
      return a.timestamp - b.timestamp;
    });
};

const getPosition = (point) => {
  if (!point) return null;

  const normalized = normalizePoint(point);

  return normalized
    ? [normalized.lat, normalized.lng]
    : null;
};


function ResizeMap() {
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();

    const resize = () => {
      map.invalidateSize({ pan: false });
    };

    let observer;

    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(resize);
      observer.observe(container);
    }

    resize();

    return () => observer?.disconnect();
  }, [map]);

  return null;
}

function MapBridge({ mapRef }) {
  const map = useMap();

  useEffect(() => {
    mapRef.current = map;

    return () => {
      mapRef.current = null;
    };
  }, [map, mapRef]);

  return null;
}

function CameraController({
  position,
  follow = true,
}) {
  const map = useMap();
  const previousPositionRef = useRef(null);

  useEffect(() => {
    if (!validPosition(position)) return;

    const previousPosition = previousPositionRef.current;

    if (!previousPosition) {
      map.flyTo(position, 15, {
        duration: 0.5,
      });

      previousPositionRef.current = [...position];
      return;
    }

    const changed =
      previousPosition[0] !== position[0] ||
      previousPosition[1] !== position[1];

    if (changed && follow) {
      map.panTo(position, {
        animate: true,
        duration: 0.3,
      });
    }

    previousPositionRef.current = [...position];
  }, [position, follow, map]);

  return null;
}

export default function MapPlayBack({
  records = [],
  height = "calc(100dvh - 50px)",
  icon = "🚶",
  showTail = true,
  follow = true,
  tailWeight = 5,
  tailOpacity = 0.9,
  selectedId = null,
  currentPoint = null,
  playbackTrail = [],
}) {
  const wrapperRef = useRef(null);
  const mapRef = useRef(null);

  const [layerId, setLayerId] = useState("street");
  const [layersOpen, setLayersOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [userLocation, setUserLocation] = useState(null);

  const record = useMemo(() => {
    if (!Array.isArray(records)) return records || null;

    if (selectedId != null) {
      return (
        records.find(
          (item) => String(item.id) === String(selectedId)
        ) || records[0] || null
      );
    }

    return records[0] || null;
  }, [records, selectedId]);

  const history = useMemo(() => {
    return normalizeHistory(record?.history || []);
  }, [record]);

  const activePoint = useMemo(() => {
    const normalizedCurrentPoint = normalizePoint(currentPoint);

    if (normalizedCurrentPoint) {
      return normalizedCurrentPoint;
    }

    return history.length
      ? history[history.length - 1]
      : null;
  }, [currentPoint, history]);

  const activePosition = useMemo(
    () => getPosition(activePoint),
    [activePoint]
  );

  const normalizedTrail = useMemo(() => {
    const normalized = normalizeHistory(playbackTrail);

    if (normalized.length) return normalized;
    return [];
  }, [playbackTrail]);

  const trailPositions = useMemo(
    () =>
      normalizedTrail
        .map(getPosition)
        .filter(validPosition),
    [normalizedTrail]
  );

  const activeLayer =
    MAP_LAYERS.find((layer) => layer.id === layerId) ||
    MAP_LAYERS[0];

  const fitRecord = () => {
    if (!mapRef.current || !history.length) return;

    const positions = history
      .map(getPosition)
      .filter(validPosition);

    if (!positions.length) return;

    if (positions.length === 1) {
      mapRef.current.flyTo(positions[0], 15, {
        duration: 0.5,
      });
      return;
    }

    mapRef.current.fitBounds(
      L.latLngBounds(positions),
      {
        padding: [50, 50],
        maxZoom: 15,
      }
    );
  };

  const resetMap = () => {
    if (!mapRef.current) return;

    if (history.length) {
      fitRecord();
    } else {
      mapRef.current.flyTo(DEFAULT_CENTER, 5, {
        duration: 0.5,
      });
    }
  };

  const locate = () => {
    if (!navigator.geolocation) {
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coordinates = [
          position.coords.latitude,
          position.coords.longitude,
        ];

        setUserLocation(coordinates);

        mapRef.current?.flyTo(coordinates, 16, {
          duration: 1,
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 5000,
      }
    );
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await wrapperRef.current?.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch (e) {
      console.warn("Fullscreen error", e);
    }
  };

  useEffect(() => {
    const onChange = () => {
      setFullscreen(Boolean(document.fullscreenElement));

      requestAnimationFrame(() => {
        mapRef.current?.invalidateSize();
      });
    };

    document.addEventListener("fullscreenchange", onChange);

    return () =>
      document.removeEventListener("fullscreenchange", onChange);
  }, []);

  return (
    <div
      ref={wrapperRef}
      className="
        relative flex min-h-0 min-w-0 w-full
        overflow-hidden border
        border-border bg-background
      "
      style={{
        height,
        maxHeight: fullscreen ? "100vh" : undefined,
      }}
    >
      <div
        className="
          relative min-h-0 min-w-0 flex-1
          overflow-hidden
        "
      >
        <MapContainer
          center={DEFAULT_CENTER}
          zoom={5}
          zoomControl={false}
          className="h-full w-full"
          style={{
            height: "100%",
            width: "100%",
          }}
        >
          {/* LAYER */}
          <TileLayer
            key={layerId}
            url={activeLayer.url}
            attribution={activeLayer.attribution}
            maxZoom={19}
          />

          <ZoomControl position="bottomright" />

          <ResizeMap />

          <MapBridge mapRef={mapRef} />

          {/* PLAYBACK TRAIL */}
          {showTail && trailPositions.length > 1 && (
            <Polyline
              positions={trailPositions}
              pathOptions={{
                color: record?.color || "#2563eb",
                weight: tailWeight,
                opacity: tailOpacity,
                lineCap: "round",
                lineJoin: "round",
              }}
            />
          )}

          {/* CURRENT PLAYBACK MARKER */}
          {record && activePosition && (
            <>
              <TrackingMapMarker
                position={activePosition}
                icon={record.icon || icon}
                popupContent={{
                  ...record,
                  trackingPosition: activePosition,
                  trackingTimestamp: activePoint?.timestamp,
                }}
              />

              <CameraController
                position={activePosition}
                follow={follow}
              />
            </>
          )}

          {/* USER LOCATION */}
          {userLocation && (
            <Marker position={userLocation}>
              <Popup>Your current location</Popup>
            </Marker>
          )}
        </MapContainer>

        {/* CONTROLS */}
        <div className="absolute left-1 top-0.5 z-[1000] flex flex-wrap gap-1">
          {/* MY LOCATION */}
          <button
            onClick={locate}
            title="My location"
            className="
              flex h-6 w-6 items-center justify-center
              rounded border border-border
              bg-background shadow hover:bg-accent
            "
          >
            <LocateFixed size={14} />
          </button>

          {/* RESET */}
          <button
            onClick={resetMap}
            title="Reset map"
            className="
              flex h-6 w-6 items-center justify-center
              rounded border border-border
              bg-background shadow hover:bg-accent
            "
          >
            <RotateCcw size={14} />
          </button>

          {/* LAYERS */}
          <div className="relative">
            <button
              onClick={() => setLayersOpen((v) => !v)}
              title="Map layers"
              className="
                flex h-6 w-6 items-center justify-center
                rounded border border-border
                bg-background shadow hover:bg-accent
              "
            >
              <Layers size={14} />
            </button>

            {layersOpen && (
              <div
                className="
                  absolute -left-15 -right-1 top-6.5
                  z-[1100] overflow-hidden rounded border
                  border-border bg-background shadow-xl
                "
              >
                {MAP_LAYERS.map((layer) => {
                  const LayerIcon = layer.icon;

                  return (
                    <button
                      key={layer.id}
                      onClick={() => {
                        setLayerId(layer.id);
                        setLayersOpen(false);
                      }}
                      className="
                        flex w-full items-center gap-1
                        px-0.5 py-0.5 text-xs transition
                        hover:bg-accent
                      "
                    >
                      <LayerIcon size={10} />

                      <span
                        className="
                          flex-1 text-[9px] font-semibold
                          text-left
                        "
                      >
                        {layer.label}
                      </span>

                      {layerId === layer.id && (
                        <Check
                          size={10}
                          className="text-green-500"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* FULLSCREEN */}
          <button
            onClick={toggleFullscreen}
            title={fullscreen ? "Exit fullscreen" : "Fullscreen"}
            className="
              flex h-6 w-6 items-center justify-center
              rounded border border-border
              bg-background shadow hover:bg-accent
            "
          >
            {fullscreen ? (
              <Minimize2 size={14} />
            ) : (
              <Maximize2 size={14} />
            )}
          </button>
        </div>        
      </div>
    </div>
  );
}