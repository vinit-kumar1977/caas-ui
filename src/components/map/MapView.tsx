
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  MapContainer,
  TileLayer,
  ZoomControl,
  useMap,
} from "react-leaflet";

import L from "leaflet";

import {
  MapPin,
  LocateFixed,
  Layers,
  RotateCcw,
  Maximize2,
  Minimize2,
  X,
  Check,
  AlertCircle,
} from "lucide-react";

import "leaflet/dist/leaflet.css";
import TrackingMapMarker from "./TrackingMapMarker";
import MAP_LAYERS from "./MapLayer";

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const DEFAULT_CENTER = [20.5937, 78.9629];
const DEFAULT_ZOOM = 5;

function isValidCoordinate(lat, lng) {
  return (
    Number.isFinite(Number(lat)) &&
    Number.isFinite(Number(lng)) &&
    Number(lat) >= -90 &&
    Number(lat) <= 90 &&
    Number(lng) >= -180 &&
    Number(lng) <= 180
  );
}

function safeCenter(value) {
  if (
    Array.isArray(value) &&
    value.length === 2 &&
    isValidCoordinate(value[0], value[1])
  ) {
    return [Number(value[0]), Number(value[1])];
  }

  return DEFAULT_CENTER;
}

function safeZoom(value) {
  const zoom = Number(value);

  if (!Number.isFinite(zoom)) return DEFAULT_ZOOM;

  return Math.max(1, Math.min(19, zoom));
}

function safeString(value) {
  if (value === null || value === undefined) return "";

  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  return "";
}

function extractPosition(record) {
  if (!record || typeof record !== "object") return null;

  const possiblePositions = [
    record,
    record.location,
    record.coordinates,
    record.currentLocation,
    record.geoLocation,
    record.geo,
  ];

  for (const item of possiblePositions) {
    if (!item || typeof item !== "object") continue;

    let lat;
    let lng;

    if (Array.isArray(item)) {
      lat = item[0];
      lng = item[1];
    } else {
      lat =
        item.lat ??
        item.latitude ??
        item.latitudeValue;

      lng =
        item.lng ??
        item.lon ??
        item.longitude ??
        item.longitudeValue;
    }

    if (isValidCoordinate(lat, lng)) {
      return {
        lat: Number(lat),
        lng: Number(lng),
      };
    }
  }

  return null;
}

function safeCallback(callback, fallback, record) {
  try {
    return typeof callback === "function"
      ? callback(record)
      : fallback;
  } catch (error) {
    console.warn("MapView callback error:", error);
    return fallback;
  }
}

function MapResizeHandler() {
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();

    const resize = () => {
      map.invalidateSize({
        pan: false,
        animate: false,
      });
    };

    const observer = new ResizeObserver(resize);

    observer.observe(container);
    resize();

    const frame = requestAnimationFrame(resize);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [map]);

  return null;
}

function MapInstanceBridge({ mapRef }) {
  const map = useMap();

  useEffect(() => {
    mapRef.current = map;

    return () => {
      mapRef.current = null;
    };
  }, [map, mapRef]);

  return null;
}

function MapCamera({
  locations,
  selectedId,
  selectedLocation,
  mapRef,
  initialCenter,
  initialZoom,
  fitOnLoad,
}) {
  const map = useMap();
  const hasInitialFit = useRef(false);

  useEffect(() => {
    if (!locations.length) {
      if (!hasInitialFit.current) {
        map.setView(initialCenter, initialZoom);
        hasInitialFit.current = true;
      }

      return;
    }

    if (selectedLocation) {
      map.flyTo(selectedLocation.position, 15, {
        duration: 0.5,
      });

      return;
    }

    if (!fitOnLoad && hasInitialFit.current) return;

    if (locations.length === 1) {
      map.flyTo(locations[0].position, 14, {
        duration: 0.5,
      });
    } else {
      const bounds = L.latLngBounds(
        locations.map((item) => item.position)
      );

      map.fitBounds(bounds, {
        padding: [50, 50],
        maxZoom: 15,
      });
    }

    hasInitialFit.current = true;
  }, [
    locations,
    selectedId,
    selectedLocation,
    map,
    initialCenter,
    initialZoom,
    fitOnLoad,
  ]);

  return null;
}

export default function MapView({
  data = [],

  getPosition,
  getLabel,
  getDescription,
  getSearchValue,

  height = "calc(100dvh - 50px)",

  initialCenter = DEFAULT_CENTER,
  initialZoom = DEFAULT_ZOOM,

  showRecordPanel = true,
  showZoom = true,

  fitOnLoad = true,
  selectedIds = [],
  onSelectedIdsChange,

  onRecordSelect,
  onLocationFound,
  onLocationError,
}) {
  const safeInitialCenter = useMemo(
    () => safeCenter(initialCenter),
    [initialCenter]
  );

  const safeInitialZoom = useMemo(
    () => safeZoom(initialZoom),
    [initialZoom]
  );

  const safeData = Array.isArray(data) ? data : [];

  const safeSelectedIds = Array.isArray(selectedIds)
    ? selectedIds
    : [];
  const selectedId =
    safeSelectedIds.length === 1
      ? safeSelectedIds[0]
      : null;

  const [userLocation, setUserLocation] = useState(null);
  const [locating, setLocating] = useState(false);

  const [fullscreen, setFullscreen] = useState(false);

  const [placeError, setPlaceError] = useState("");

  const [mapLayer, setMapLayer] = useState("street");
  const [showLayers, setShowLayers] = useState(false);

  const mapRef = useRef(null);
  const wrapperRef = useRef(null);

  const locations = useMemo(() => {
    return safeData
      .map((record, index) => {
        if (!record || typeof record !== "object") {
          return null;
        }

        const position = safeCallback(
          getPosition,
          extractPosition(record),
          record
        );

        let validPosition = null;

        if (Array.isArray(position)) {
          if (
            position.length >= 2 &&
            isValidCoordinate(position[0], position[1])
          ) {
            validPosition = {
              lat: Number(position[0]),
              lng: Number(position[1]),
            };
          }
        } else if (
          position &&
          typeof position === "object" &&
          isValidCoordinate(position.lat, position.lng)
        ) {
          validPosition = {
            lat: Number(position.lat),
            lng: Number(position.lng),
          };
        }

        if (!validPosition) return null;

        const fallbackLabel =
          record.name ??
          record.fullName ??
          record.title ??
          record.userId ??
          record.id ??
          `Record ${index + 1}`;

        const label = safeCallback(
          getLabel,
          fallbackLabel,
          record
        );

        const description = safeCallback(
          getDescription,
          record.email ??
          record.phone ??
          record.address ??
          "",
          record
        );

        const searchValue = safeCallback(
          getSearchValue,
          [
            label,
            description,
            record.userId,
            record.username,
            record.email,
            record.phone,
          ]
            .filter(Boolean)
            .join(" "),
          record
        );

        return {
          id: String(record.id ?? index),
          record,
          position: [
            validPosition.lat,
            validPosition.lng,
          ],
          label: safeString(label) || `Record ${index + 1}`,
          description: safeString(description),
          searchValue: safeString(searchValue),
        };
      })
      .filter(Boolean);
  }, [
    safeData,
    getPosition,
    getLabel,
    getDescription,
    getSearchValue,
  ]);

  const filteredLocations = locations;

  const selectedLocation = useMemo(() => {
    if (safeSelectedIds.length !== 1) return null;

    return (
      filteredLocations.find(
        (location) =>
          String(location.id) ===
          String(safeSelectedIds[0])
      ) ?? null
    );
  }, [filteredLocations, safeSelectedIds]);

  // Toggle marker selection.
  const handleMarkerSelect = (id) => {
    const isAlreadySelected = selectedIds[0] === id;

    const nextSelection = isAlreadySelected ? [] : [id];

    onSelectedIdsChange?.(nextSelection);
    onRecordSelect?.(isAlreadySelected ? null : id);
  };

  // Reset selections and camera.
  const handleReset = useCallback(() => {
    onSelectedIdsChange?.([]);
    setPlaceError("");
    setShowLayers(false);

    if (!mapRef.current) return;

    mapRef.current.setView(
      safeInitialCenter,
      safeInitialZoom,
      {
        animate: true,
      }
    );

    if (locations.length > 1) {
      const bounds = L.latLngBounds(
        locations.map((location) => location.position)
      );

      mapRef.current.fitBounds(bounds, {
        padding: [50, 50],
        maxZoom: 15,
        animate: true,
      });
    } else if (locations.length === 1) {
      mapRef.current.setView(
        locations[0].position,
        14,
        {
          animate: true,
        }
      );
    }
  }, [
    onSelectedIdsChange,
    safeInitialCenter,
    safeInitialZoom,
    locations,
  ]);

  // Current browser location.
  const handleLocate = useCallback(() => {
    if (!navigator.geolocation) {
      const error = new Error(
        "Geolocation is not supported by this browser."
      );

      setPlaceError(error.message);

      try {
        onLocationError?.(error);
      } catch { }

      return;
    }

    setLocating(true);
    setPlaceError("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coordinates = [
          position.coords.latitude,
          position.coords.longitude,
        ];

        setUserLocation(coordinates);
        setLocating(false);

        mapRef.current?.flyTo(coordinates, 16, {
          duration: 1,
        });

        try {
          onLocationFound?.(coordinates);
        } catch (error) {
          console.warn(
            "MapView onLocationFound error:",
            error
          );
        }
      },
      (error) => {
        setLocating(false);

        let message = "Unable to retrieve your location.";

        if (error.code === error.PERMISSION_DENIED) {
          message = "Location permission was denied.";
        } else if (
          error.code === error.POSITION_UNAVAILABLE
        ) {
          message = "Location information is unavailable.";
        } else if (error.code === error.TIMEOUT) {
          message = "Location request timed out.";
        }

        setPlaceError(message);

        try {
          onLocationError?.(error);
        } catch { }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 5000,
      }
    );
  }, [onLocationFound, onLocationError]);

  // Fullscreen.
  const handleFullscreen = async () => {
    const wrapper = wrapperRef.current;

    if (!wrapper) return;

    try {
      if (!document.fullscreenElement) {
        await wrapper.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch (error) {
      console.warn("Fullscreen error:", error);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setFullscreen(Boolean(document.fullscreenElement));

      requestAnimationFrame(() => {
        mapRef.current?.invalidateSize({
          pan: false,
        });
      });
    };

    document.addEventListener(
      "fullscreenchange",
      handleFullscreenChange
    );

    return () => {
      document.removeEventListener(
        "fullscreenchange",
        handleFullscreenChange
      );
    };
  }, []);

  const activeMapLayer =
    MAP_LAYERS.find((layer) => layer.id === mapLayer) ||
    MAP_LAYERS[0];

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
          center={safeInitialCenter}
          zoom={safeInitialZoom}
          zoomControl={false}
          scrollWheelZoom
          doubleClickZoom
          dragging
          touchZoom
          keyboard
          preferCanvas
          className="h-full w-full"
          style={{
            height: "100%",
            width: "100%",
          }}
        >
          {/* Map layer */}
          <TileLayer
            key={mapLayer}
            url={activeMapLayer.url}
            attribution={activeMapLayer.attribution}
            maxZoom={19}
          />

          {showZoom && (
            <ZoomControl position="bottomright" />
          )}

          <MapResizeHandler />

          <MapInstanceBridge mapRef={mapRef} />

          <MapCamera
            locations={filteredLocations}
            selectedId={selectedId}
            selectedLocation={selectedLocation}
            mapRef={mapRef}
            initialCenter={safeInitialCenter}
            initialZoom={safeInitialZoom}
            fitOnLoad={fitOnLoad}
          />

          {/* Tracked records */}
          {filteredLocations.map((animal) => {
            const isSelected = safeSelectedIds.some(
              (id) => String(id) === String(animal.id)
            );

            return (
              <TrackingMapMarker
                key={animal.id}
                position={animal.position}
                name={animal.label}
                status={animal.record?.status || "active"}
                icon={animal.record?.icon || "🐈"}
                selected={isSelected}
                onClick={() => handleMarkerSelect(animal.id)}
              />
            );
          })}

          {/* Current browser location */}
          {userLocation && (
            <TrackingMapMarker
              position={userLocation} 
            />
          )}
        </MapContainer>

        {/* Map controls */}
        <div
          className="
            absolute left-1 right-2 top-1 z-[1000]
            flex flex-wrap items-start gap-0.5
            sm:left-1 sm:right-auto sm:top-1
          "
        >
          {/* My location */}
          <button
            type="button"
            onClick={handleLocate}
            disabled={locating}
            title="My location"
            aria-label="My location"
            className="
              flex h-6 w-6 items-center justify-center
              rounded border border-border bg-background
              shadow-md transition hover:bg-accent
              disabled:opacity-50
            "
          >
            <LocateFixed
              size={14}
              className={
                locating ? "animate-pulse text-primary" : ""
              }
            />
          </button>

          {/* Reset */}
          <button
            type="button"
            onClick={handleReset}
            title="Reset map"
            aria-label="Reset map"
            className="
              flex h-6 w-6 items-center justify-center
              rounded border border-border bg-background
              shadow-md transition hover:bg-accent
            "
          >
            <RotateCcw size={14} />
          </button>
          {/* Layers */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowLayers((value) => !value)}
              title="Map layers"
              aria-label="Map layers"
              className="
                flex h-6 w-6 items-center justify-center
                rounded border border-border bg-background
                shadow-md transition hover:bg-accent
              "
            >
              <Layers size={14} />
            </button>

            {showLayers && (
              <div
                className="
                  absolute -left-12 right-0 top-6 z-[1100]
                  overflow-hidden rounded border
                  border-border bg-background shadow-xl
                "
                style={{ width: "100px" }}
              >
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

                      <span
                        className="
                          flex-1 text-[9px] font-semibold text-left
                        "
                      >
                        {layer.label}
                      </span>

                      {mapLayer === layer.id && (
                        <Check size={10} />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Fullscreen */}
          <button
            type="button"
            onClick={handleFullscreen}
            title={fullscreen ? "Exit fullscreen" : "Fullscreen"}
            aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
            className="
              flex h-6 w-6 items-center justify-center
              rounded border border-border bg-background
              shadow-md transition hover:bg-accent
            "
          >
            {fullscreen ? (
              <Minimize2 size={14} />
            ) : (
              <Maximize2 size={14} />
            )}
          </button>
        </div>

        {/* Error */}
        {placeError && (
          <div
            className="
              absolute left-1/2 top-16 z-[1000]
              max-w-[calc(100%-24px)]
              -translate-x-1/2
            "
          >
            <div
              className="
                flex items-center gap-2
                rounded-lg border border-destructive/20
                bg-background/95 px-3 py-2
                text-xs text-destructive shadow-lg
              "
            >
              <AlertCircle
                size={15}
                className="shrink-0"
              />

              <span>{placeError}</span>

              <button
                type="button"
                onClick={() => setPlaceError("")}
                aria-label="Dismiss error"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Selected record panel: shown only for one selected record */}
        {selectedLocation && showRecordPanel && (
          <div
            className="
              absolute bottom-14 left-3 z-[1000]
              w-[min(320px,calc(100%-24px))]
            "
          >
            <div
              className="
                rounded-xl border border-border
                bg-background/95 p-3 shadow-xl
                backdrop-blur
              "
            >
              <div className="flex items-start gap-2">
                <div
                  className="
                    flex h-9 w-9 shrink-0
                    items-center justify-center
                    rounded-lg bg-primary/10 text-primary
                  "
                >
                  <MapPin size={18} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">
                    {selectedLocation.label}
                  </p>

                  {selectedLocation.description && (
                    <p
                      className="
                        mt-1 break-words text-xs
                        text-muted-foreground
                      "
                    >
                      {selectedLocation.description}
                    </p>
                  )}

                  <p
                    className="
                      mt-1 text-[10px]
                      text-muted-foreground
                    "
                  >
                    {selectedLocation.position[0].toFixed(6)},
                    {" "}
                    {selectedLocation.position[1].toFixed(6)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onSelectedIdsChange?.([])
                  }
                  aria-label="Clear selected record"
                  className="
                    text-muted-foreground
                    hover:text-foreground
                  "
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
