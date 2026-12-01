
import React, {
  memo,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  MapContainer,
  TileLayer,
  ZoomControl,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

import MapController from "./MapController";
import MapBridge from "./MapBridge";
import ResizeMap from "./ResizeMap";
import LiveTrackingManager from "./LiveTrackingManager";
import MapPlayback from "./MapPlayback-2";
import TrackingPolyline from "./TrackingPolyline";

import MAP_LAYERS from "./MapLayer";

import {
  DEFAULT_CENTER,
  getRecordPosition,
} from "./mapUtils";

const TrackingMap = memo(function TrackingMap({
  locations = [],
  records,
  height = "calc(100dvh - 50px)",
  center = DEFAULT_CENTER,
  zoom = 5,

  // Live tracking
  liveTracking = true,
  selectedIds = [],
  onMarkerClick,
  showMarkers = true,
  showMarkerPopup = true,
  markerSize = 35,

  // Playback
  playback = null,

  // Trail
  showTail = true,
  tailWeight = 5,
  tailOpacity = 0.9,

  // Camera
  follow = true,

  // Map controller
  showControls = true,
  showZoom = true,
  initialLayer = "street",
  onLayerChange,

  // Optional map ref
  mapRef: externalMapRef,

  // Additional map options
  maxZoom = 19,
  minZoom = 2,

  // Optional custom reset positions
  resetPositions,
}) {
  const wrapperRef = useRef(null);
  const internalMapRef = useRef(null);

  const mapRef = externalMapRef || internalMapRef;

  const [layerId, setLayerId] =
    useState(initialLayer);

  const activeLayer =
    MAP_LAYERS.find((layer) => layer.id === layerId) ||
    MAP_LAYERS[0];

  const liveRecords = useMemo(() => {
    if (Array.isArray(records)) {
      return records;
    }

    return Array.isArray(locations)
      ? locations
      : [];
  }, [records, locations]);

  const normalizedResetPositions = useMemo(() => {
    if (Array.isArray(resetPositions)) {
      return resetPositions;
    }

    return liveRecords
      .map(getRecordPosition)
      .filter(Boolean);
  }, [resetPositions, liveRecords]);

  const playbackRecord = playback?.record || null;

  const playbackHistory =
    playback?.history ||
    playbackRecord?.history ||
    [];

  const isPlaybackActive = Boolean(playback);

  const selectedPlaybackIndex =
    playback?.playbackIndex ?? 0;

  return (
    <div
      ref={wrapperRef}
      className="
        relative flex min-h-0 min-w-0 w-full
        overflow-hidden border border-border
        bg-background
      "
      style={{
        height,
      }}
    >
      <div className="relative min-h-0 min-w-0 flex-1 overflow-hidden">
        <MapContainer
          center={center}
          zoom={zoom}
          minZoom={minZoom}
          maxZoom={maxZoom}
          zoomControl={false}
          className="h-full w-full"
          style={{
            height: "100%",
            width: "100%",
          }}
        >
          {/* MAP LAYER */}
          <TileLayer
            key={layerId}
            url={activeLayer.url}
            attribution={activeLayer.attribution}
            maxZoom={activeLayer.maxZoom || maxZoom}
          />

          {/* DEFAULT ZOOM */}
          {showZoom && (
            <ZoomControl position="bottomright" />
          )}

          {/* MAP BRIDGE */}
          <MapBridge mapRef={mapRef} />

          {/* RESIZE */}
          <ResizeMap />

          {/* MAP CONTROLLER */}
          {showControls && (
            <MapController
              mapRef={mapRef}
              wrapperRef={wrapperRef}
              layerId={layerId}
              setLayerId={setLayerId}
              locations={liveRecords}
              resetPositions={normalizedResetPositions}
              onLayerChange={onLayerChange}
            />
          )}

          {/* LIVE TRACKING */}
          {showMarkers &&
            liveTracking &&
            !isPlaybackActive && (
              <LiveTrackingManager
                locations={liveRecords}
                selectedIds={selectedIds}
                onMarkerClick={onMarkerClick}
                showPopup={showMarkerPopup}
                markerSize={markerSize}
              />
            )}

          {/* PLAYBACK */}
          {isPlaybackActive &&
            playbackRecord && (
              <MapPlayback
                record={playbackRecord}
                history={playbackHistory}
                playbackIndex={selectedPlaybackIndex}
                playing={playback.playing || false}
                speed={playback.speed || 1}
                follow={playback.follow ?? follow}
                showTail={playback.showTail ?? showTail}
                tailWeight={
                  playback.tailWeight ?? tailWeight
                }
                tailOpacity={
                  playback.tailOpacity ?? tailOpacity
                }
                markerIcon={playback.icon || "🚶"}
                color={playback.color}
              />
            )}

          {/* OPTIONAL EXTERNAL TRAIL */}
          {playback?.trail && (
            <TrackingPolyline
              positions={playback.trail}
              color={playback.color || "#2563eb"}
              weight={tailWeight}
              opacity={tailOpacity}
              show={showTail}
            />
          )}
        </MapContainer>
      </div>
    </div>
  );
});

export default TrackingMap;
