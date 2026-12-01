
export const DEFAULT_CENTER = [20.5937, 78.9629];

export const validPosition = (position) => {
  if (!Array.isArray(position) || position.length < 2) {
    return false;
  }

  const lat = Number(position[0]);
  const lng = Number(position[1]);

  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
};

export const normalizePoint = (point) => {
  if (!point) return null;

  const lat = Number(point.latitude ?? point.lat);
  const lng = Number(point.longitude ?? point.lng);

  if (!validPosition([lat, lng])) return null;

  const rawTimestamp =
    point.timestamp ??
    point.recordedAt ??
    point.createdAt ??
    point.updatedAt;

  const timestamp =
    typeof rawTimestamp === "number"
      ? rawTimestamp
      : rawTimestamp
        ? new Date(rawTimestamp).getTime()
        : null;

  return {
    ...point,
    lat,
    lng,
    latitude: lat,
    longitude: lng,
    timestamp:
      Number.isFinite(timestamp) ? timestamp : null,
  };
};

export const normalizeHistory = (history = []) => {
  if (!Array.isArray(history)) return [];

  return history
    .map(normalizePoint)
    .filter(Boolean)
    .sort((a, b) => {
      if (a.timestamp == null) return 1;
      if (b.timestamp == null) return -1;

      return a.timestamp - b.timestamp;
    });
};

export const getPosition = (point) => {
  if (!point) return null;

  const normalized = normalizePoint(point);

  return normalized
    ? [normalized.lat, normalized.lng]
    : null;
};

export const getLatestPoint = (record) => {
  if (!record) return null;

  const current = normalizePoint(record);

  if (current) {
    return current;
  }

  const history = normalizeHistory(record.history);

  return history.length
    ? history[history.length - 1]
    : null;
};

export const getRecordPosition = (record) => {
  const point = getLatestPoint(record);

  return getPosition(point);
};

export const getTimestamp = (timestamp) => {
  if (!timestamp) return "N/A";

  const date =
    typeof timestamp === "number"
      ? new Date(timestamp)
      : new Date(timestamp);

  if (Number.isNaN(date.getTime())) {
    return "N/A";
  }

  return date.toLocaleString();
};
