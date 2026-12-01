
import React, { useCallback, useEffect, useMemo, useState } from "react";
import TrackingPlaybackCard from "@/components/map/TrackingPlaybackCard";
import MapPlayBack from "@/components/map/MapPlayBack";
import { useCommon } from "@/context/CommonContext";
import { HISTORY_PLAYBACK, HOME } from "@/routes/webRoutes";
import { useFetch } from "@/hooks/api";
import TrackingMap from "@/components/map/TrackingMap";
const trackingData = [
  {
    id: "user-1",
    name: "Charlie",
    latitude: 18.5204,
    longitude: 73.8567,
  },
  {
    id: "user-2",
    name: "John",
    latitude: 19.076,
    longitude: 72.8777,
  },
  {
    id: "user-3",
    name: "David",
    latitude: 28.6139,
    longitude: 77.209,
  },
];



// const trackingData = [
//   {
//     id: "pet-1",
//     name: "Charlie",
//     phone: "9876543210",
//     email: "charlie@gmail.com",
//     color: "#2563eb",
//     history: [
//       {
//         latitude: 18.5204,
//         longitude: 73.8567,
//         timestamp: "2026-11-27T10:00:00",
//       },
//       {
//         latitude: 18.5220,
//         longitude: 73.8580,
//         timestamp: "2026-11-27T10:01:00",
//       },
//       {
//         latitude: 18.5240,
//         longitude: 73.8600,
//         timestamp: "2026-11-27T10:02:00",
//       },
//       {
//         latitude: 18.5260,
//         longitude: 73.8620,
//         timestamp: "2026-11-27T10:03:00",
//       },
//       {
//         latitude: 18.5280,
//         longitude: 73.8640,
//         timestamp: "2026-11-27T10:04:00",
//       },
//       {
//         latitude: 18.5300,
//         longitude: 73.8660,
//         timestamp: "2026-11-27T10:05:00",
//       },
//       {
//         latitude: 18.5320,
//         longitude: 73.8680,
//         timestamp: "2026-11-27T10:06:00",
//       },
//       {
//         latitude: 18.5340,
//         longitude: 73.8700,
//         timestamp: "2026-11-27T10:07:00",
//       },
//       {
//         latitude: 18.5360,
//         longitude: 73.8720,
//         timestamp: "2026-11-27T10:08:00",
//       },
//       {
//         latitude: 18.5380,
//         longitude: 73.8740,
//         timestamp: "2026-11-27T10:09:00",
//       },
//     ],
//   },
//   {
//     id: "pet-2",
//     name: "Rocky",
//     phone: "9876543211",
//     email: "rocky@gmail.com",
//     color: "#16a34a",
//     history: [
//       {
//         latitude: 18.5100,
//         longitude: 73.8400,
//         timestamp: "2026-11-27T10:00:00",
//       },
//       {
//         latitude: 18.5115,
//         longitude: 73.8420,
//         timestamp: "2026-11-27T10:01:00",
//       },
//       {
//         latitude: 18.5130,
//         longitude: 73.8440,
//         timestamp: "2026-11-27T10:02:00",
//       },
//       {
//         latitude: 18.5150,
//         longitude: 73.8460,
//         timestamp: "2026-11-27T10:03:00",
//       },
//       {
//         latitude: 18.5170,
//         longitude: 73.8480,
//         timestamp: "2026-11-27T10:04:00",
//       },
//       {
//         latitude: 18.5190,
//         longitude: 73.8500,
//         timestamp: "2026-11-27T10:05:00",
//       },
//       {
//         latitude: 18.5210,
//         longitude: 73.8520,
//         timestamp: "2026-11-27T10:06:00",
//       },
//       {
//         latitude: 18.5230,
//         longitude: 73.8540,
//         timestamp: "2026-11-27T10:07:00",
//       },
//       {
//         latitude: 18.5250,
//         longitude: 73.8560,
//         timestamp: "2026-11-27T10:08:00",
//       },
//       {
//         latitude: 18.5270,
//         longitude: 73.8580,
//         timestamp: "2026-11-27T10:09:00",
//       },
//     ],
//   },
//   {
//     id: "pet-3",
//     name: "Max",
//     phone: "9876543212",
//     email: "max@gmail.com",
//     color: "#dc2626",
//     history: [
//       {
//         latitude: 18.5500,
//         longitude: 73.8800,
//         timestamp: "2026-11-27T10:00:00",
//       },
//       {
//         latitude: 18.5520,
//         longitude: 73.8820,
//         timestamp: "2026-11-27T10:01:00",
//       },
//       {
//         latitude: 18.5540,
//         longitude: 73.8840,
//         timestamp: "2026-11-27T10:02:00",
//       },
//       {
//         latitude: 18.5560,
//         longitude: 73.8860,
//         timestamp: "2026-11-27T10:03:00",
//       },
//       {
//         latitude: 18.5580,
//         longitude: 73.8880,
//         timestamp: "2026-11-27T10:04:00",
//       },
//       {
//         latitude: 18.5600,
//         longitude: 73.8900,
//         timestamp: "2026-11-27T10:05:00",
//       },
//       {
//         latitude: 18.5620,
//         longitude: 73.8920,
//         timestamp: "2026-11-27T10:06:00",
//       },
//       {
//         latitude: 18.5640,
//         longitude: 73.8940,
//         timestamp: "2026-11-27T10:07:00",
//       },
//       {
//         latitude: 18.5660,
//         longitude: 73.8960,
//         timestamp: "2026-11-27T10:08:00",
//       },
//       {
//         latitude: 18.5680,
//         longitude: 73.8980,
//         timestamp: "2026-11-27T10:09:00",
//       },
//     ],
//   },
// ];

export default function HistoryPlayBack() {
  const { setBreadcrumbs } = useCommon();

  useEffect(() => {
    setBreadcrumbs([
      { href: HOME, label: "Home" },
      { href: HISTORY_PLAYBACK, label: "Playback History" },
    ]);
  }, [setBreadcrumbs]);

  // Fetch users
  const { data: response } = useFetch("users", null);
  const users = response?.data?.users || [];

  const [selectedId, setSelectedId] = useState(null);
  const [historyDate,setHistoryDate] = useState(new Date().toLocaleDateString("en-CA"));

  // Fetch selected user's history
  const { data: locationResponse, isLoading: isLocationLoading } = useFetch(
    selectedId ? `tracking/users/${selectedId}/history` : null,
    null
  );

  // Selected user
  const selectedUser = useMemo(() => {
    return users.find(
      (user) => String(user.id) === String(selectedId)
    );
  }, [users, selectedId]);

  // Normalize API points
  const selectedHistory = useMemo(() => {
    const locations = locationResponse?.locations || [];

    return locations
      .map((point) => {
        const lat = Number(point.latitude);
        const lng = Number(point.longitude);
        const timestamp = new Date(point.recordedAt).getTime();

        if (
          !Number.isFinite(lat) ||
          !Number.isFinite(lng) ||
          !Number.isFinite(timestamp) ||
          lat < -90 ||
          lat > 90 ||
          lng < -180 ||
          lng > 180
        ) {
          return null;
        }

        return {
          ...point,
          lat,
          lng,
          latitude: lat,
          longitude: lng,
          timestamp,
          recordedAt: point.recordedAt,
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.timestamp - b.timestamp);
  }, [locationResponse]);

  // Map record format
  const playbackRecords = useMemo(() => {
    if (!selectedId || !selectedHistory.length) {
      return [];
    }

    return [
      {
        ...(selectedUser || {}),
        id: selectedId,
        name: selectedUser?.name || selectedUser?.label || "Tracked User",
        phone: selectedUser?.phone || "",
        color: selectedUser?.color || "#2563eb",
        history: selectedHistory,
      },
    ];
  }, [selectedId, selectedUser, selectedHistory]);

  // Playback state emitted by playback panel
  const [playbackState, setPlaybackState] = useState({
    selectedId: null,
    playbackPoints: [],
    playbackIndex: 0,
    currentPoint: null,
    playbackTrail: [],
    playing: false,
    speed: 1,
  });

  // Selection
  const handleSelectedId = useCallback((id) => {
    setSelectedId(id);

    setPlaybackState({
      selectedId: id,
      playbackPoints: [],
      playbackIndex: 0,
      currentPoint: null,
      playbackTrail: [],
      playing: false,
      speed: 1,
    });
  }, []);

  // Playback updates
  const handlePlaybackChange = useCallback((state) => {
    if (!state) return;

    setPlaybackState((prev) => ({
      ...prev,
      ...state,
    }));
  }, []);

  // Normalize current playback point
  const currentPoint = useMemo(() => {
    const point = playbackState.currentPoint;
    if (!point) return null;

    const lat = Number(point.lat ?? point.latitude);
    const lng = Number(point.lng ?? point.longitude);

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return null;
    }

    return {
      ...point,
      lat,
      lng,
      latitude: lat,
      longitude: lng,
      timestamp:
        typeof point.timestamp === "number"
          ? point.timestamp
          : new Date(point.timestamp).getTime(),
    };
  }, [playbackState.currentPoint]);

  // Normalize trail for map
  const playbackTrail = useMemo(() => {
    return (playbackState.playbackTrail || [])
      .map((point) => {
        const lat = Number(point.lat ?? point.latitude);
        const lng = Number(point.lng ?? point.longitude);

        const timestamp =
          typeof point.timestamp === "number"
            ? point.timestamp
            : new Date(point.timestamp).getTime();

        if (
          !Number.isFinite(lat) ||
          !Number.isFinite(lng) ||
          !Number.isFinite(timestamp)
        ) {
          return null;
        }

        return {
          ...point,
          lat,
          lng,
          latitude: lat,
          longitude: lng,
          timestamp,
        };
      })
      .filter(Boolean);
  }, [playbackState.playbackTrail]);

  const generateTrackingData = (count = 100000) => {
  const cities = [
    { lat: 18.5204, lng: 73.8567 }, // Pune
    { lat: 19.0760, lng: 72.8777 }, // Mumbai
    { lat: 28.6139, lng: 77.2090 }, // Delhi
    { lat: 12.9716, lng: 77.5946 }, // Bangalore
    { lat: 13.0827, lng: 80.2707 }, // Chennai
    { lat: 22.5726, lng: 88.3639 }, // Kolkata
    { lat: 17.3850, lng: 78.4867 }, // Hyderabad
    { lat: 23.0225, lng: 72.5714 }, // Ahmedabad
    { lat: 26.9124, lng: 75.7873 }, // Jaipur
    { lat: 11.0168, lng: 76.9558 }, // Coimbatore
  ];

  return Array.from({ length: count }, (_, index) => {
    const city = cities[index % cities.length];

    return {
      id: `user-${index + 1}`,
      name: `User ${index + 1}`,
      latitude: city.lat + (Math.random() - 0.5) * 0.15,
      longitude: city.lng + (Math.random() - 0.5) * 0.15,
    };
  });
};

// Generate 100,000 users
const trackingData = generateTrackingData(1000);

console.log(trackingData);

  return (
    <div className="relative h-full min-h-0 max-w-full overflow-hidden px-2 pt-2.5">
      <div className="flex h-full min-h-0 w-full gap-0 overflow-hidden">
        {/* PLAYBACK PANEL */}
        <TrackingPlaybackCard
          data={users}
          selectedId={selectedId}
          setSelectedId={handleSelectedId}
          selectedHistory={selectedHistory}
          setHistoryDate={setHistoryDate}
          historyDate={historyDate}
          onPlaybackChange={handlePlaybackChange}
          panelWidth="200px"
        />

        {/* PLAYBACK MAP */}
        {/* <MapPlayBack
          records={playbackRecords}
          selectedId={selectedId}
          currentPoint={currentPoint}
          playbackTrail={playbackTrail}
          playing={playbackState.playing}
          follow={true}
        /> */}
        <MapPlayBack
          records={playbackRecords}
          selectedId={selectedId}
          currentPo int={currentPoint}
          playbackTrail={playbackTrail}
          playing={playbackState.playing}
          follow={true}
        />
        {/* <TrackingMap
        locations={trackingData}
        /> */}
      </div>
    </div>
  );
}
