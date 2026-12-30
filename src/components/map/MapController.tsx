
import React, { useEffect, useState } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import { Marker, Popup } from "react-leaflet";
import {
  Layers,
  LocateFixed,
  RotateCcw,
  Maximize2,
  Minimize2,
  Check,
} from "lucide-react";

import MAP_LAYERS from "./MapLayer";
import { DEFAULT_CENTER, validPosition } from "./mapUtils";

function MapController({
  mapRef,
  wrapperRef,
  layerId,
  setLayerId,
  locations = [],
  resetPositions = [],
  onLayerChange,
}) {
  const map = useMap();

  const [layersOpen, setLayersOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [userLocation, setUserLocation] = useState(null);

  const activeLayer =
    MAP_LAYERS.find((layer) => layer.id === layerId) ||
    MAP_LAYERS[0];

  useEffect(() => {
    if (mapRef) {
      mapRef.current = map;
    }

    return () => {
      if (mapRef) mapRef.current = null;
    };
  }, [map, mapRef]);

  useEffect(() => {
    const onChange = () => {
      setFullscreen(
        Boolean(document.fullscreenElement)
      );

      requestAnimationFrame(() => {
        map.invalidateSize({
          pan: false,
          animate: false,
        });
      });
    };

    document.addEventListener("fullscreenchange", onChange);

    return () =>
      document.removeEventListener("fullscreenchange", onChange);
  }, [map]);

  const fitPositions = (positions = resetPositions) => {
    const valid = positions.filter(validPosition);

    if (!valid.length) {
      map.flyTo(DEFAULT_CENTER, 5, {
        duration: 0.5,
      });

      return;
    }

    if (valid.length === 1) {
      map.flyTo(valid[0], 15, {
        duration: 0.5,
      });

      return;
    }

    map.fitBounds(L.latLngBounds(valid), {
      padding: [50, 50],
      maxZoom: 15,
    });
  };

  const resetMap = () => {
    fitPositions();
  };

  const locate = () => {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coordinates = [
          position.coords.latitude,
          position.coords.longitude,
        ];

        setUserLocation(coordinates);

        map.flyTo(coordinates, 16, {
          duration: 1,
        });
      },
      (error) => {
        console.warn("Location error:", error.message);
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
        await wrapperRef?.current?.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch (error) {
      console.warn("Fullscreen error", error);
    }
  };

  return (
    <>
      {/* USER LOCATION */}
      {userLocation && (
        <div className="hidden">
          {userLocation[0]}
        </div>
      )}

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
                      onLayerChange?.(layer);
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
          title={
            fullscreen
              ? "Exit fullscreen"
              : "Fullscreen"
          }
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
    </>
  );
}

export default MapController;
