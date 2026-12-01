
import React, { useEffect, useState } from "react";
import { useMap, TileLayer } from "react-leaflet";
import L from "leaflet";

import {
  LocateFixed,
  Layers,
  RotateCcw,
  Maximize2,
  Minimize2,
  Check,
} from "lucide-react";

import MAP_LAYERS from "./MapLayer";

/* ------------------------- Map Instance Bridge ------------------------- */

function MapInstanceBridge({ mapRef }) {
  const map = useMap();

  useEffect(() => {
    if (!mapRef) return;

    mapRef.current = map;

    return () => {
      if (mapRef.current === map) {
        mapRef.current = null;
      }
    };
  }, [map, mapRef]);

  return null;
}

/* --------------------------- Resize Handler --------------------------- */

function MapResizeHandler() {
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();

    const observer = new ResizeObserver(() => {
      map.invalidateSize({ pan: false });
    });

    observer.observe(container);

    const timeout = setTimeout(() => {
      map.invalidateSize({ pan: false });
    }, 300);

    return () => {
      observer.disconnect();
      clearTimeout(timeout);
    };
  }, [map]);

  return null;
}

/* ---------------------------- Map Camera ---------------------------- */

function MapCamera({
  locations,
  selectedLocation,
  initialCenter,
  initialZoom,
  fitOnLoad,
}) {
  const map = useMap();

  useEffect(() => {
    if (!selectedLocation) return;

    const latitude = Number(selectedLocation.latitude);
    const longitude = Number(selectedLocation.longitude);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return;
    }

    map.flyTo(
      [latitude, longitude],
      Math.max(map.getZoom(), 16),
      { duration: 1 }
    );
  }, [selectedLocation, map]);

  useEffect(() => {
    if (!fitOnLoad || !locations.length || selectedLocation) {
      return;
    }

    const validLocations = locations.filter((location) => {
      const lat = Number(location.latitude);
      const lng = Number(location.longitude);

      return (
        Number.isFinite(lat) &&
        Number.isFinite(lng) &&
        lat >= -90 &&
        lat <= 90 &&
        lng >= -180 &&
        lng <= 180
      );
    });

    if (!validLocations.length) {
      if (initialCenter) {
        map.setView(initialCenter, initialZoom);
      }

      return;
    }

    if (validLocations.length === 1) {
      map.setView(
        [
          Number(validLocations[0].latitude),
          Number(validLocations[0].longitude),
        ],
        initialZoom || 16
      );

      return;
    }

    const bounds = L.latLngBounds(
      validLocations.map((location) => [
        Number(location.latitude),
        Number(location.longitude),
      ])
    );

    map.fitBounds(bounds, {
      padding: [50, 50],
      maxZoom: 16,
    });
  }, [
    map,
    locations,
    selectedLocation,
    fitOnLoad,
    initialCenter,
    initialZoom,
  ]);

  return null;
}

/* --------------------------- Tile Layers --------------------------- */

function ActiveMapLayers({ mapLayer }) {
  const selectedLayer =
    MAP_LAYERS.find((layer) => layer.id === mapLayer) ||
    MAP_LAYERS[0];

  if (!selectedLayer) return null;

  return (
    <>
      {/* Main Base Layer */}
      <TileLayer
        key={`base-${selectedLayer.id}`}
        url={selectedLayer.url}
        attribution={selectedLayer.attribution}
        subdomains={selectedLayer.subdomains || "abc"}
        maxZoom={selectedLayer.maxZoom ?? 19}
        maxNativeZoom={selectedLayer.maxNativeZoom}
        opacity={selectedLayer.opacity ?? 1}
      />

      {/* Additional Overlay Layers */}
      {selectedLayer.overlays?.map((overlay, index) => (
        <TileLayer
          key={`${selectedLayer.id}-overlay-${index}`}
          url={overlay.url}
          attribution={overlay.attribution || ""}
          subdomains={overlay.subdomains || "abc"}
          maxZoom={overlay.maxZoom ?? selectedLayer.maxZoom ?? 19}
          maxNativeZoom={
            overlay.maxNativeZoom ??
            selectedLayer.maxNativeZoom ??
            selectedLayer.maxZoom
          }
          opacity={overlay.opacity ?? 1}
        />
      ))}
    </>
  );
}

/* ------------------------- Layer Dropdown ------------------------- */

function MapLayerDropdown({
  mapLayer,
  setMapLayer,
  showLayers,
  setShowLayers,
}) {
  return (
    <div className="relative">
      <button
        type="button"
        title="Map layers"
        onClick={() => setShowLayers((prev) => !prev)}
        className="flex h-6 w-6 items-center justify-center rounded border bg-background shadow hover:bg-accent"
      >
        <Layers size={14} />
      </button>

      {showLayers && (
        <div className="absolute -left-12 top-6 z-[1100] w-[100px] max-h-[70vh] overflow-y-auto rounded border bg-background shadow-lg">
          {MAP_LAYERS.map((layer) => {
            const LayerIcon = layer.icon;

            return (
              <button
                key={layer.id}
                type="button"
                onClick={() => {
                  setMapLayer(layer.id);
                  setShowLayers(false);
                }}
                className="
                  flex w-full items-center gap-1
                  px-1 py-0.5 text-xs transition
                  hover:bg-accent
                "
              >
                <LayerIcon size={9} />

                <span className="flex-1 text-[9px] font-semibold text-left">
                  {layer.label}
                </span>

                {mapLayer === layer.id && <Check size={10} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ----------------------- Map Controller ----------------------- */

export default function TrackingMapController({
  mapRef,
  locations = [],
  selectedLocation,
  initialCenter,
  initialZoom,
  fitOnLoad = true,

  onLocate,
  onReset,
  onFullscreen,
  fullscreen,
  locating,

  mapLayer,
  setMapLayer,
}) {
  const [showLayers, setShowLayers] = useState(false);

  return (
    <>
      <MapInstanceBridge mapRef={mapRef} />

      <MapResizeHandler />

      <MapCamera
        locations={locations}
        selectedLocation={selectedLocation}
        initialCenter={initialCenter}
        initialZoom={initialZoom}
        fitOnLoad={fitOnLoad}
      />

      {/* Dynamic map layers */}
      <ActiveMapLayers mapLayer={mapLayer} />

      {/* Map Controller Toolbar */}
      <div
        className="absolute left-1 right-2 top-1 z-[1000] flex flex-wrap items-center gap-0.5 sm:left-1 sm:right-auto"
        style={{ pointerEvents: "auto" }}
      >
        {/* Locate */}
        <button
          type="button"
          title="My location"
          onClick={onLocate}
          disabled={locating}
          className="flex h-6 w-6 items-center justify-center rounded border bg-background shadow hover:bg-accent disabled:opacity-50"
        >
          <LocateFixed
            size={14}
            className={locating ? "animate-pulse" : ""}
          />
        </button>

        {/* Reset */}
        <button
          type="button"
          title="Reset map"
          onClick={onReset}
          className="flex h-6 w-6 items-center justify-center rounded border bg-background shadow hover:bg-accent"
        >
          <RotateCcw size={14} />
        </button>

        {/* Layers */}
        <MapLayerDropdown
          mapLayer={mapLayer}
          setMapLayer={setMapLayer}
          showLayers={showLayers}
          setShowLayers={setShowLayers}
        />

        {/* Fullscreen */}
        <button
          type="button"
          title={fullscreen ? "Exit fullscreen" : "Fullscreen"}
          onClick={onFullscreen}
          className="flex h-6 w-6 items-center justify-center rounded border bg-background shadow hover:bg-accent"
        >
          {fullscreen ? (
            <Minimize2 size={14} />
          ) : (
            <Maximize2 size={14} />
          )}
        </button>
      </div>
    </>
  );
}
