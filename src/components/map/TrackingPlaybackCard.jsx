
import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  X,
  Check,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Rewind,
  FastForward,
  Clock,
  MapPin,
  RotateCcw,
} from "lucide-react";

const extractPosition = (record) => {
  if (!record) return null;

  const candidates = [
    record,
    record.location,
    record.currentLocation,
    record.coordinates,
    record.geoLocation,
    record.geo,
  ];

  for (const item of candidates) {
    if (!item) continue;

    if (Array.isArray(item)) {
      const lat = Number(item[0]);
      const lng = Number(item[1]);

      if (
        Number.isFinite(lat) &&
        Number.isFinite(lng) &&
        lat >= -90 &&
        lat <= 90 &&
        lng >= -180 &&
        lng <= 180
      ) {
        return { lat, lng };
      }
    }

    if (typeof item === "object") {
      const lat = Number(
        item.lat ?? item.latitude ?? item.latitudeValue
      );

      const lng = Number(
        item.lng ?? item.lon ?? item.longitude ?? item.longitudeValue
      );

      if (
        Number.isFinite(lat) &&
        Number.isFinite(lng) &&
        lat >= -90 &&
        lat <= 90 &&
        lng >= -180 &&
        lng <= 180
      ) {
        return { lat, lng };
      }
    }
  }

  return null;
};

const extractTimestamp = (record, index = 0) => {
  const value =
    record?.timestamp ??
    record?.trackedAt ??
    record?.locationTimestamp ??
    record?.recordedAt ??
    record?.createdAt ??
    record?.updatedAt ??
    record?.time ??
    record?.date;

  if (value == null) return index;

  const timestamp =
    typeof value === "number"
      ? value
      : new Date(value).getTime();

  return Number.isFinite(timestamp) ? timestamp : index;
};

const getHistory = (record, externalHistory = null) => {
  const history =
    externalHistory ??
    record?.playbackPoints ??
    record?.history ??
    record?.track ??
    record?.positions ??
    record?.trackingHistory ??
    [];

  if (!Array.isArray(history)) return [];

  return history
    .map((point, index) => {
      const position = extractPosition(point);

      if (!position) return null;

      return {
        ...point,
        ...position,
        timestamp: extractTimestamp(point, index),
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.timestamp - b.timestamp);
};

const formatTime = (timestamp) => {
  if (timestamp == null || !Number.isFinite(timestamp)) {
    return "--:--:--";
  }

  return new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
};

export default function TrackingPlaybackCard({
  data = [],
  search = "",
  setSearch,
  setSelectedId,
  selectedId,
  selectedHistory = null,
  onPlaybackChange,
  panelWidth = "20%",
}) {
  const [expandedId, setExpandedId] = useState(null);
  const [playbackIndex, setPlaybackIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    if (selectedId == null) {
      setExpandedId(null);
      setPlaybackIndex(0);
      setPlaying(false);
      return;
    }

    setExpandedId(selectedId);
  }, [selectedId]);

  const normalizedRecords = useMemo(() => {
    return data.map((record) => {
      const recordHistory =
        String(record.id) === String(selectedId)
          ? selectedHistory
          : null;

      const history = getHistory(record, recordHistory);
      const latestPoint = history[history.length - 1];

      const position = latestPoint
        ? [latestPoint.lat, latestPoint.lng]
        : (() => {
            const extracted = extractPosition(record);
            return extracted
              ? [extracted.lat, extracted.lng]
              : null;
          })();

      return {
        ...record,
        history,
        position,
      };
    });
  }, [data, selectedId, selectedHistory]);

  const activeRecord = useMemo(
    () =>
      data.find(
        (record) => String(record.id) === String(expandedId)
      ),
    [data, expandedId]
  );

  const playbackPoints = useMemo(
    () =>
      getHistory(
        activeRecord,
        String(expandedId) === String(selectedId)
          ? selectedHistory
          : null
      ),
    [activeRecord, expandedId, selectedId, selectedHistory]
  );

  const safePlaybackIndex = playbackPoints.length
    ? Math.min(playbackIndex, playbackPoints.length - 1)
    : 0;

  const currentPoint = playbackPoints[safePlaybackIndex] || null;

  useEffect(() => {
    if (!onPlaybackChange) return;

    const trail =
      currentPoint && playbackPoints.length
        ? playbackPoints.slice(0, safePlaybackIndex + 1)
        : [];

    onPlaybackChange({
      records: normalizedRecords,
      selectedId: expandedId,
      activeRecord: activeRecord || null,
      playbackPoints,
      playbackIndex: safePlaybackIndex,
      currentPoint,
      playbackTrail: trail,
      playing,
      speed,
    });
  }, [
    onPlaybackChange,
    normalizedRecords,
    expandedId,
    activeRecord,
    playbackPoints,
    safePlaybackIndex,
    currentPoint,
    playing,
    speed,
  ]);

  useEffect(() => {
    if (!playing || playbackPoints.length <= 1) return;

    if (safePlaybackIndex >= playbackPoints.length - 1) {
      setPlaying(false);
      return;
    }

    const timer = setTimeout(() => {
      setPlaybackIndex((prev) =>
        Math.min(prev + 1, playbackPoints.length - 1)
      );
    }, 1000 / speed);

    return () => clearTimeout(timer);
  }, [
    playing,
    safePlaybackIndex,
    playbackPoints.length,
    speed,
  ]);

  const selectRecord = (location) => {
    setPlaying(false);
    setPlaybackIndex(0);
    setExpandedId(location.id);
    setSelectedId?.(location.id);
  };

  const togglePlaybackPanel = (location) => {
    if (String(expandedId) === String(location.id)) {
      setPlaying(false);
      setExpandedId(null);
      setPlaybackIndex(0);
      setSelectedId?.(null);
      return;
    }

    setPlaying(false);
    setExpandedId(location.id);
    setPlaybackIndex(0);
    setSpeed(1);
    setSelectedId?.(location.id);
  };

  const togglePlay = (location) => {
    const history = getHistory(
      location,
      String(location.id) === String(selectedId)
        ? selectedHistory
        : null
    );

    if (!history.length) return;

    if (String(expandedId) !== String(location.id)) {
      setExpandedId(location.id);
      setPlaybackIndex(0);
      setSpeed(1);
      setSelectedId?.(location.id);
      setPlaying(true);
      return;
    }

    if (
      playbackIndex >= history.length - 1 &&
      !playing
    ) {
      setPlaybackIndex(0);
      setPlaying(true);
      setSelectedId?.(location.id);
      return;
    }

    setPlaying((prev) => !prev);
    setSelectedId?.(location.id);
  };

  const selectPoint = (index) => {
    setPlaying(false);

    const nextIndex = Math.max(
      0,
      Math.min(index, playbackPoints.length - 1)
    );

    setPlaybackIndex(nextIndex);
  };

  const jumpSeconds = (seconds) => {
    if (!playbackPoints.length || !currentPoint) return;

    setPlaying(false);

    const targetTimestamp =
      currentPoint.timestamp + seconds * 1000;

    let closestIndex = playbackIndex;
    let closestDistance = Infinity;

    playbackPoints.forEach((point, index) => {
      const distance = Math.abs(
        point.timestamp - targetTimestamp
      );

      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    setPlaybackIndex(closestIndex);
  };

  const previousPoint = () => selectPoint(playbackIndex - 1);
  const nextPoint = () => selectPoint(playbackIndex + 1);

  const restart = () => {
    setPlaying(false);
    setPlaybackIndex(0);
  };

  const filteredData = useMemo(() => {
    if (!search) return data;

    const query = search.toLowerCase();

    return data.filter((location) =>
      [
        location.name,
        location.label,
        location.email,
        location.phone,
        location.id,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [data, search]);

  return (
    <aside
      className="flex min-h-0 min-w-0 max-h-[calc(100vh-50px)] flex-col border me-1 border-border bg-background"
      style={{
        flexBasis: panelWidth,
        width: panelWidth,
        flexShrink: 0,
      }}
    >
      {/* SEARCH HEADER */}
      <div className="shrink-0 border-b border-border p-0.5">
        <div className="flex h-6 items-center gap-1 rounded border border-border bg-muted/30 px-0.5">
          <Search className="h-3 w-3 shrink-0 text-muted-foreground" />

          <input
            value={search}
            onChange={(e) => {
              setSearch?.(e.target.value);
              setPlaying(false);
            }}
            placeholder="Search..."
            aria-label="Search..."
            className="min-w-0 flex-1 bg-transparent text-[10px] outline-none placeholder:text-muted-foreground"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch?.("")}
              className="text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <X size={10} className="text-red-500" />
            </button>
          )}
        </div>
      </div>

      {/* RECORD LIST */}
      <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto p-0.5">
        {filteredData.length > 0 ? (
          filteredData.map((location, index) => {
            const isSelected =
              String(expandedId) === String(location.id);

            const isExpanded = isSelected;
            const isPlayingRecord = isExpanded && playing;

            const history = getHistory(
              location,
              String(location.id) === String(selectedId)
                ? selectedHistory
                : null
            );

            return (
              <div
                key={location.id}
                className={`group relative flex flex-col rounded border transition-all duration-200 ${
                  isSelected
                    ? "border-green-500/40 bg-green-500/5"
                    : "border-border hover:bg-accent/40"
                }`}
              >
                {/* RECORD HEADER */}
                <div
                  role="button"
                  tabIndex={0}
                  aria-selected={isSelected}
                  onClick={() => selectRecord(location)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      selectRecord(location);
                    }
                  }}
                  className="flex cursor-pointer items-center gap-1 p-1"
                >
                  {/* PROFILE */}
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border transition-colors ${
                      isSelected
                        ? "border-green-500/50"
                        : "border-border"
                    }`}
                  >
                    <img
                      src={
                        location.image ||
                        "https://endureva.cloud/backend-services-pm-management/pm-prod/EI1794845850104-534028955.jpg"
                      }
                      alt={location.label || "Profile"}
                      className="h-full w-full object-contain p-0.5"
                    />
                  </div>

                  {/* RECORD INFO */}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[9px] font-semibold text-foreground">
                      {location.name ||
                        location.label ||
                        `Record ${index + 1}`}
                    </p>

                    <p className="mt-0 line-clamp-2 break-words text-[8px] leading-relaxed text-muted-foreground">
                      {location.email}
                    </p>
                  </div>

                  {/* PLAYBACK DROPDOWN ICON */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      togglePlaybackPanel(location);
                    }}
                    title={
                      isExpanded
                        ? "Close playback"
                        : "Open playback"
                    }
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all ${
                      isExpanded
                        ? "border-green-500/30 bg-green-500 text-white hover:bg-green-600"
                        : "border-border text-muted-foreground hover:border-green-500/50 hover:bg-green-500/10 hover:text-green-600"
                    }`}
                  >
                    {isPlayingRecord ? (
                      <Pause size={10} />
                    ) : isSelected ? (
                      <Check size={12} strokeWidth={3} />
                    ) : (
                      <Play size={12} />
                    )}
                  </button>
                </div>

                {/* PLAYBACK PANEL */}
                {isExpanded && (
                  <div className="space-y-0 border-t border-green-500/20 bg-muted/20 p-1">
                    {/* PANEL HEADER */}
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1">
                        <Clock size={10} className="text-green-600" />

                        <span className="text-[9px] font-semibold text-foreground">
                          History playback
                        </span>
                      </div>

                      <span className="text-[9px] tabular-nums text-muted-foreground">
                        {formatTime(currentPoint?.timestamp)}
                      </span>
                    </div>

                    {/* NO HISTORY */}
                    {history.length === 0 ? (
                      <div className="rounded border border-dashed border-border px-1 py-1 text-center">
                        <MapPin
                          size={14}
                          className="mx-auto mb-1 text-muted-foreground/50"
                        />

                        <p className="text-[9px] text-muted-foreground">
                          No GPS history available for playback.
                        </p>

                        <p className="mt-1 text-[8px] text-muted-foreground/70">
                          Add history, track, or playbackPoints to this record.
                        </p>
                      </div>
                    ) : (
                      <>
                        {/* TIMELINE */}
                        <div className="space-y-0">
                          <input
                            type="range"
                            min={0}
                            max={history.length - 1}
                            value={Math.min(
                              playbackIndex,
                              history.length - 1
                            )}
                            onChange={(e) => {
                              setSelectedId?.(location.id);
                              setPlaybackIndex(Number(e.target.value));
                              setPlaying(false);
                            }}
                            className="h-1 w-full cursor-pointer accent-green-500"
                          />

                          <div className="flex items-center justify-between text-[8px] text-muted-foreground">
                            <span>
                              {formatTime(history[0]?.timestamp)}
                            </span>

                            <span>
                              {formatTime(
                                history[history.length - 1]?.timestamp
                              )}
                            </span>
                          </div>
                        </div>

                        {/* PLAYBACK CONTROLS */}
                        <div className="flex items-center justify-between gap-0 pb-1">
                          <button
                            type="button"
                            onClick={() => jumpSeconds(-10)}
                            title="Rewind 10 seconds"
                            className="flex h-5 w-5 items-center justify-center rounded border border-border transition hover:bg-accent"
                          >
                            <Rewind size={10} />
                          </button>

                          <button
                            type="button"
                            onClick={previousPoint}
                            title="Previous point"
                            disabled={playbackIndex <= 0}
                            className="flex h-5 w-5 items-center justify-center rounded border border-border transition hover:bg-accent disabled:opacity-40"
                          >
                            <SkipBack size={11} />
                          </button>

                          <button
                            type="button"
                            onClick={() => togglePlay(location)}
                            title={playing ? "Pause" : "Play"}
                            className="flex h-5 w-5 items-center justify-center rounded-full bg-green-600 text-white shadow-sm transition hover:bg-green-700"
                          >
                            {playing ? (
                              <Pause size={10} />
                            ) : (
                              <Play size={10} />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={nextPoint}
                            title="Next point"
                            disabled={
                              playbackIndex >= history.length - 1
                            }
                            className="flex h-5 w-5 items-center justify-center rounded border border-border transition hover:bg-accent disabled:opacity-40"
                          >
                            <SkipForward size={10} />
                          </button>

                          <button
                            type="button"
                            onClick={() => jumpSeconds(10)}
                            title="Forward 10 seconds"
                            className="flex h-5 w-5 items-center justify-center rounded border border-border transition hover:bg-accent"
                          >
                            <FastForward size={10} />
                          </button>

                          <select
                            value={speed}
                            onChange={(e) =>
                              setSpeed(Number(e.target.value))
                            }
                            className="h-5 rounded border border-border bg-background px-0 font-semibold text-[8px] outline-none"
                          >
                            <option value={0.5}>0.5x</option>
                            <option value={1}>1x</option>
                            <option value={2}>2x</option>
                            <option value={4}>4x</option>
                            <option value={8}>8x</option>
                          </select>

                          <button
                            type="button"
                            onClick={restart}
                            title="Restart"
                            className="flex h-5 items-center gap-1 rounded border border-border px-1.5 text-[8px] transition hover:bg-accent"
                          >
                            <RotateCcw size={10} />
                          </button>
                        </div>

                        {/* CURRENT POINT */}
                        <div className="rounded border border-border/50 bg-background px-0.5 py-1">
                          <div className="flex items-center justify-between gap-0 text-[8px] text-muted-foreground">
                            <span className="flex min-w-0 items-center gap-0.5">
                            </span>

                            <span className="flex shrink-0 items-center cursor-pointer">
                              <input
                                type="date"
                                value={
                                  currentPoint?.timestamp
                                    ? new Date(
                                        currentPoint.timestamp
                                      )
                                        .toISOString()
                                        .slice(0, 10)
                                    : ""
                                }
                                onChange={(e) => {
                                  const selectedDate = e.target.value;

                                  if (!selectedDate) return;

                                  const dateStart = new Date(
                                    `${selectedDate}T00:00:00`
                                  ).getTime();

                                  const dateEnd =
                                    dateStart + 86400000;

                                  const dateIndexes = history
                                    .map((point, i) => ({
                                      point,
                                      i,
                                    }))
                                    .filter(
                                      ({ point }) =>
                                        point.timestamp >= dateStart &&
                                        point.timestamp < dateEnd
                                    );

                                  if (dateIndexes.length) {
                                    setPlaying(false);
                                    setPlaybackIndex(
                                      dateIndexes[0].i
                                    );
                                  }
                                }}
                                className="border border-gray-300 px-0.5 cursor-pointer rounded outline-none"
                              />
                            </span>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
            <Search className="mb-3 h-8 w-8 text-muted-foreground/40" />

            <p className="text-[10px] font-semibold">
              No records found
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
