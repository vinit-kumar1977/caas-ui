import React, { useCallback, useEffect, useState } from "react";
import TrackingPlaybackCard from "@/components/map/TrackingPlaybackCard";
import MapPlayBack from "@/components/map/MapPlayBack";
import MapView from "@/components/map/MapView";
import { useCommon } from "@/context/CommonContext";
import { HISTORY, HOME } from "@/routes/webRoutes";

const demoData = [
  {
    id: "pet-1",
    name: "Rocky",
    phone: "7084911751",
    image: "https://example.com/rocky.jpg",
    history: [
      { latitude: 18.5204, longitude: 73.8567, timestamp: "2026-11-27T10:00:00" },
      { latitude: 18.5210, longitude: 73.8570, timestamp: "2026-11-27T10:00:05" },
      { latitude: 18.5220, longitude: 73.8580, timestamp: "2026-11-27T10:00:10" },
      { latitude: 18.5230, longitude: 73.8590, timestamp: "2026-11-27T10:00:15" },
      { latitude: 18.5240, longitude: 73.8600, timestamp: "2026-11-27T10:00:20" },
      { latitude: 18.5250, longitude: 73.8610, timestamp: "2026-11-27T10:00:25" },
    ],
  },
  {
    id: "pet-2",
    name: "Max",
    phone: "9876543210",
    history: [
      { latitude: 18.5300, longitude: 73.8500, timestamp: "2026-11-27T10:01:00" },
      { latitude: 18.5310, longitude: 73.8510, timestamp: "2026-11-27T10:01:05" },
      { latitude: 18.5320, longitude: 73.8520, timestamp: "2026-11-27T10:01:10" },
      { latitude: 18.5330, longitude: 73.8530, timestamp: "2026-11-27T10:01:15" },
      { latitude: 18.5340, longitude: 73.8540, timestamp: "2026-11-27T10:01:20" },
    ],
  },
  {
    id: "pet-3",
    name: "Charlie",
    phone: "1234567890",
    history: [
      { latitude: 18.5100, longitude: 73.8400, timestamp: "2026-11-27T10:02:00" },
      { latitude: 18.5110, longitude: 73.8410, timestamp: "2026-11-27T10:02:05" },
      { latitude: 18.5120, longitude: 73.8420, timestamp: "2026-11-27T10:02:10" },
      { latitude: 18.5130, longitude: 73.8430, timestamp: "2026-11-27T10:02:15" },
      { latitude: 18.5140, longitude: 73.8440, timestamp: "2026-11-27T10:02:20" },
    ],
  },
  {
    id: "pet-4",
    name: "Buddy",
    phone: "9999999999",
    history: [
      { latitude: 18.5400, longitude: 73.8600, timestamp: "2026-11-27T10:03:00" },
      { latitude: 18.5410, longitude: 73.8610, timestamp: "2026-11-27T10:03:05" },
      { latitude: 18.5420, longitude: 73.8620, timestamp: "2026-11-27T10:03:10" },
      { latitude: 18.5430, longitude: 73.8630, timestamp: "2026-11-27T10:03:15" },
      { latitude: 18.5440, longitude: 73.8640, timestamp: "2026-11-27T10:03:20" },
    ],
  },
];

export default function History() {
    const {
        setBreadcrumbs
      } = useCommon();
    useEffect(() => {
        setBreadcrumbs([
          { href: HOME, label: "Home" },
          { href: HISTORY, label: "History" },
        ]);
      }, [setBreadcrumbs]);
  const [playbackState, setPlaybackState] = useState({
    records: [],
    selectedId: null,
    activeRecord: null,
    playbackPoints: [],
    playbackIndex: 0,
    currentPoint: null,
    playbackTrail: [],
    playing: false,
    speed: 1,
  });

  const handlePlaybackChange = useCallback((state) => {
    setPlaybackState((prev) => {
      // Avoid unnecessary parent updates when the state is unchanged.
      if (
        prev.selectedId === state.selectedId &&
        prev.playbackIndex === state.playbackIndex &&
        prev.playing === state.playing &&
        prev.speed === state.speed &&
        prev.currentPoint === state.currentPoint &&
        prev.records === state.records &&
        prev.playbackTrail === state.playbackTrail
      ) {
        return prev;
      }

      return state;
    });
  }, []);

  return (
    <div className="relative h-full min-h-0 max-w-full overflow-hidden px-2 pt-2.5">
      <div className="flex h-full min-h-0 w-full gap-0 overflow-hidden">
        {/* PLAYBACK PANEL */}
        <TrackingPlaybackCard
          data={demoData}
          onPlaybackChange={handlePlaybackChange}
          panelWidth="200px"
        />

        {/* <MapView/> */}
        <MapPlayBack
          records={playbackState.records}
          selectedId={playbackState.selectedId}
          currentPoint={playbackState.currentPoint}
          playbackTrail={playbackState.playbackTrail}
          playing={playbackState.playing}
          follow={true}
          // height="100%"
        />
      </div>
    </div>
  );

  const trackingIcons = {
  human: "🚶",
  vehicle: "🚗",
  pet: "🐾",
  animal: "🐎",
  delivery: "🚚",
  bike: "🚲",
  aircraft: "✈️",
  ship: "🚢",
  location: "📍",
  satellite: "🛰️",
  default: "🧭",
};
}