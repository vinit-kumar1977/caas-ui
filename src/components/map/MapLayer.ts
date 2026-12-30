
import {
  Globe,
  Map as MapIcon,
  Satellite,
} from "lucide-react";

const MAP_LAYERS = [
  {
    id: "street",
    label: "Street",
    icon: MapIcon,
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19,
  },
  {
    id: "satellite",
    label: "Satellite",
    icon: Satellite,
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles &copy; Esri",
    maxZoom: 19,
  },
  {
    id: "terrain",
    label: "Terrain",
    icon: Globe,
    url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
    attribution: "Map data &copy; OpenStreetMap contributors, SRTM",
    maxZoom: 17,
  },
];

export default MAP_LAYERS;
