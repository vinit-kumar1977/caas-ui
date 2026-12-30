
import { useEffect } from "react";
import { useMap } from "react-leaflet";

export default function ResizeMap() {
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();

    const resize = () => {
      map.invalidateSize({
        animate: false,
        pan: false,
      });
    };

    let observer;

    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(resize);
      observer.observe(container);
    }

    resize();

    return () => observer?.disconnect();
  }, [map]);

  return null;
}
