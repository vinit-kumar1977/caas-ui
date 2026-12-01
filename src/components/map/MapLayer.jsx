import {
  Crosshair,
  Globe,
  HeartHandshake,
  MapIcon,
  Mountain,
  Navigation,
  Layers2,
  Satellite,
} from "lucide-react";

const OSM =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const ESRI = "Tiles &copy; Esri";
const ESRI_BASE =
  "https://server.arcgisonline.com/ArcGIS/rest/services";

const MAP_LAYERS = [
  {
    id: "street",
    label: "Street",
    icon: MapIcon,
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    // attribution: OSM,
    maxZoom: 19,
  },
  {
    id: "esri-street",
    label: "Esri Street",
    icon: Navigation,
    url: `${ESRI_BASE}/World_Street_Map/MapServer/tile/{z}/{y}/{x}`,
    // attribution: ESRI,
    maxZoom: 19,
  },
  {
    id: "humanitarian",
    label: "Humanitarian",
    icon: HeartHandshake,
    url: "https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png",
    // attribution: `${OSM}, Tiles <a href="https://www.openstreetmap.fr/">OSM France</a>`,
    maxZoom: 19,
  },
  {
    id: "gray",
    label: "Gray Canvas",
    icon: Layers2,
    url: `${ESRI_BASE}/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}`,
    // attribution: `${ESRI} - Esri, HERE, Garmin, OpenStreetMap contributors`,
    maxZoom: 16,
  },
  {
    id: "satellite",
    label: "Satellite",
    icon: Satellite,
    url: `${ESRI_BASE}/World_Imagery/MapServer/tile/{z}/{y}/{x}`,
    // attribution: `${ESRI} - Source: Esri, Maxar, Earthstar Geographics`,
    maxZoom: 19,
  },
  {
    id: "hybrid",
    label: "Hybrid",
    icon: Globe,
    url: `${ESRI_BASE}/World_Imagery/MapServer/tile/{z}/{y}/{x}`,
    // attribution: `${ESRI} - Source: Esri, Maxar, Earthstar Geographics`,
    maxZoom: 19,
    overlays: [
      {
        url: `${ESRI_BASE}/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}`,
        maxZoom: 19,
      },
      {
        url: `${ESRI_BASE}/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}`,
        maxZoom: 19,
      },
    ],
  },
  {
    id: "topographic",
    label: "Topographic",
    icon: Mountain,
    url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
    // attribution: `${OSM}, SRTM | Style &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (CC-BY-SA)`,
    maxZoom: 17,
  },
  {
    id: "esri-topo",
    label: "Esri Topo",
    icon: Mountain,
    url: `${ESRI_BASE}/World_Topo_Map/MapServer/tile/{z}/{y}/{x}`,
    // attribution: `${ESRI} - Esri, HERE, Garmin, FAO, NOAA, USGS`,
    maxZoom: 19,
  },
  {
    id: "cyclosm",
    label: "CyclOSM",
    icon: Crosshair,
    url: "https://{s}.tile-cyclosm.openstreetmap.fr/cyclosm/{z}/{x}/{y}.png",
    // attribution: `${OSM}, <a href="https://www.cyclosm.org">CyclOSM</a>`,
    maxZoom: 20,
  },
];

export default MAP_LAYERS;