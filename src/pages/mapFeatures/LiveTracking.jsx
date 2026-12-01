
import React, { useEffect, useState } from "react";
import MapView from "@/components/map/MapView";
import { useCommon } from "@/context/CommonContext";
import { HOME, LIVE_TRAKING } from "@/routes/webRoutes";
import RecordSearch from "@/components/map/RecordSearch";
import { useFetch } from "@/hooks/api";

const baseNames = [
  "Aarav Sharma", "Vivaan Patel", "Aditya Kumar", "Vihaan Singh",
  "Arjun Mehta", "Sai Verma", "Reyansh Gupta", "Krishna Joshi",
  "Ishaan Shah", "Kabir Malhotra", "Rohan Desai", "Anaya Rao",
  "Diya Kapoor", "Aadhya Nair", "Myra Jain", "Sara Khan",
  "Ira Mishra", "Kiara Das", "Saanvi Kulkarni", "Tara Iyer",
  "Neha Sharma", "Rahul Patil", "Amit Yadav", "Karan Thakur",
  "Manav Sinha", "Dev Choudhary", "Aryan Bose", "Nikhil Roy",
  "Pranav Shetty", "Harsh Pandey", "Pooja Agarwal", "Sneha Reddy",
  "Simran Kaur", "Meera Pillai", "Anjali Ghosh", "Ritika Saxena",
  "Abhishek Tiwari", "Shivam Dubey", "Akash Gupta", "Yash Bansal",
  "Tanvi More", "Palak Arora", "Nitin Wagh", "Siddharth Rao",
  "Madhav Joshi", "Parth Shah", "Omkar Pawar", "Gauri Deshmukh",
  "Vansh Khanna", "Riya Sen"
];

const liveTrackingData = Array.from({ length: 1000 }, (_, index) => {
  const baseName = baseNames[index % baseNames.length];
  const userNumber = Math.floor(index / baseNames.length) + 1;

  const statuses = ["active", "active", "active", "idle", "offline"];
  const icons = ["👤", "🧍", "🚶", "🏃"];

  const status = statuses[index % statuses.length];

  const latitude = 18.5204 + Math.sin(index * 1.7) * 0.075;
  const longitude = 73.8567 + Math.cos(index * 1.3) * 0.085;

  return {
    id: `track-user-${index + 1}`,
    name: `${baseName} ${userNumber > 1 ? userNumber : ""}`.trim(),
    label: `${baseName} ${userNumber > 1 ? userNumber : ""}`.trim(),

    trackingType: "human",
    status,
    icon: icons[index % icons.length],

    location: {
      latitude,
      longitude,
    },

    latitude,
    longitude,

    speed: status === "active"
      ? +(2 + (index % 12) * 1.4).toFixed(1)
      : 0,

    battery: 20 + ((index * 13) % 81),

    deviceId: `DEV-${String(index + 1).padStart(4, "0")}`,

    lastUpdated: new Date(
      Date.now() - index * 15000
    ).toISOString(),

    metadata: {
      trackingEnabled: status !== "offline",
      accuracy: 5 + (index % 20),
      source: "gps",
    },
  };
});

console.log(liveTrackingData,'fagh')

export default function LiveTracking() {
  const { setBreadcrumbs } = useCommon();

  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    setBreadcrumbs([
      { href: HOME, label: "Home" },
      { href: LIVE_TRAKING, label: "Live Tracking" },
    ]);
  }, [setBreadcrumbs]);

  const { data: response, isLoading: isTableLoading } = useFetch(
      "users",
      null,
      // { page, limit, ...list.params },
    );
    const { data: locationResponse, isLoading: isLocationLoading } = useFetch(
      "users",
      null,
      // { page, limit, ...list.params },
    );
console.log(locationResponse,'res')
  return (
    <div className="relative h-full min-h-0 max-w-full overflow-hidden px-2 pt-2.5">
      <div className="flex h-full min-h-0 w-full gap-0 overflow-hidden">
        <RecordSearch
          data={response?.data?.users || []}
          search={search}
          setSearch={setSearch}
          selectedIds={selectedIds}
          setSelectedIds={setSelectedIds}
          panelWidth="200px"
        />

        <MapView
          data={liveTrackingData}
          selectedIds={selectedIds}
          onSelectedIdsChange={setSelectedIds}
          showRecordPanel={false}
        />
      </div>
    </div>
  );
}
