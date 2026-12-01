import { useEffect, useRef, useState } from "react";
import { Polyline } from "react-leaflet";
import TrackingMapMarker from "./TrackingMapMarker";

const validPosition = (position) =>
  Array.isArray(position) &&
  position.length >= 2 &&
  Number.isFinite(Number(position[0])) &&
  Number.isFinite(Number(position[1])) &&
  Number(position[0]) >= -90 &&
  Number(position[0]) <= 90 &&
  Number(position[1]) >= -180 &&
  Number(position[1]) <= 180;

function SmoothTrackingMarker({
  record = {},
  icon = "🚶",
  duration = 1200,
  tailColor = "#2563eb",
  tailWeight = 5,
  tailOpacity = 0.9,
  showTail = true,
  maxTailPoints = 500,
}) {
  const [animatedPosition, setAnimatedPosition] = useState(null);
  const [tail, setTail] = useState([]);

  const positionRef = useRef(null);
  const tailRef = useRef([]);
  const animationRef = useRef(null);

  const history = Array.isArray(record?.history)
    ? record.history
    : [];

  useEffect(() => {
    // Default map is blank
    if (!record?.id || history.length === 0) {
      positionRef.current = null;
      tailRef.current = [];
      setAnimatedPosition(null);
      setTail([]);
      return;
    }

    const points = history
      .map((point) => {
        const lat = Number(point.latitude ?? point.lat);
        const lng = Number(point.longitude ?? point.lng);

        if (!validPosition([lat, lng])) return null;

        return {
          lat,
          lng,
          timestamp: point.timestamp,
        };
      })
      .filter(Boolean);

    if (!points.length) {
      positionRef.current = null;
      tailRef.current = [];
      setAnimatedPosition(null);
      setTail([]);
      return;
    }

    // Cancel any existing animation
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }

    // Start from the first history point
    const firstPosition = [points[0].lat, points[0].lng];

    positionRef.current = firstPosition;
    tailRef.current = [];

    setAnimatedPosition(firstPosition);
    setTail([]);

    let cancelled = false;

    const animateSegment = (start, target, segmentDuration) =>
      new Promise((resolve) => {
        const startTime = performance.now();

        const animate = (time) => {
          if (cancelled) {
            resolve();
            return;
          }

          const progress = Math.min(
            (time - startTime) / Math.max(segmentDuration, 1),
            1
          );

          // Smooth acceleration and deceleration
          const eased =
            progress < 0.5
              ? 2 * progress * progress
              : 1 - Math.pow(-2 * progress + 2, 2) / 2;

          const nextPosition = [
            start[0] + (target[0] - start[0]) * eased,
            start[1] + (target[1] - start[1]) * eased,
          ];

          positionRef.current = nextPosition;
          setAnimatedPosition(nextPosition);

          // Build the tail progressively
          if (showTail) {
            const previousTail = tailRef.current;
            const lastPoint =
              previousTail[previousTail.length - 1];

            if (
              !lastPoint ||
              lastPoint[0] !== nextPosition[0] ||
              lastPoint[1] !== nextPosition[1]
            ) {
              const updatedTail = [
                ...previousTail,
                nextPosition,
              ].slice(-maxTailPoints);

              tailRef.current = updatedTail;
              setTail(updatedTail);
            }
          }

          if (progress < 1) {
            animationRef.current = requestAnimationFrame(animate);
          } else {
            positionRef.current = target;
            animationRef.current = null;
            resolve();
          }
        };

        animationRef.current = requestAnimationFrame(animate);
      });

    const playHistory = async () => {
      for (let i = 1; i < points.length; i++) {
        if (cancelled) return;

        const start = positionRef.current;

        const target = [
          points[i].lat,
          points[i].lng,
        ];

        if (!validPosition(start)) {
          positionRef.current = target;
          setAnimatedPosition(target);
          continue;
        }

        await animateSegment(
          [...start],
          target,
          duration
        );
      }
    };

    playHistory();

    return () => {
      cancelled = true;

      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
    };
  }, [record?.id, history, duration, showTail, maxTailPoints]);

  if (!animatedPosition) return null;

  return (
    <>
      {/* PROGRESSIVE TAIL */}
      {showTail && tail.length > 1 && (
        <Polyline
          positions={tail}
          pathOptions={{
            color: tailColor,
            weight: tailWeight,
            opacity: tailOpacity,
            lineCap: "round",
            lineJoin: "round",
          }}
        />
      )}

      {/* MOVING MARKER */}
      <TrackingMapMarker
        position={animatedPosition}
        icon={icon}
        popupContent={record}
      />
    </>
  );
}

export default SmoothTrackingMarker;