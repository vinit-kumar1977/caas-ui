
import { useMap } from "react-leaflet";
import { useEffect } from "react";

export default function MapBridge({ mapRef }) {
  const map = useMap();

  useEffect(() => {
    if (!mapRef) return;

    mapRef.current = map;

    return () => {
      mapRef.current = null;
    };
  }, [map, mapRef]);

  return null;
}
