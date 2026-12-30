const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pad = (n) => String(n).padStart(2, "0");

const toDate = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};

export const toDateInputValue = (value) => {
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const d = toDate(value);
  if (!d) return "";
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
export const toDateTimeInputValue = (value) => {
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return value;
  const d = toDate(value);
  if (!d) return "";
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
export const toApiDateTime = (value) => {
  const d = toDate(value);
  return d ? d.toISOString() : null;
};

const formatWith = (d, fmt) =>
  fmt
    .replace(/yyyy/g, d.getFullYear())
    .replace(/MMM/g, MONTHS[d.getMonth()])
    .replace(/dd/g, pad(d.getDate()))
    .replace(/HH/g, pad(d.getHours()))
    .replace(/hh/g, pad(d.getHours() % 12 || 12))
    .replace(/mm/g, pad(d.getMinutes()))
    .replace(/\ba\b/g, d.getHours() >= 12 ? "PM" : "AM");

export const formatDisplayDate = (value, fmt = "dd MMM yyyy") => {
  const d = toDate(value);
  return d ? formatWith(d, fmt) : "-";
};

export const formatDateTime = (value, fmt = "dd MMM yyyy, hh:mm a") => {
  const d = toDate(value);
  return d ? formatWith(d, fmt) : "-";
};

export const formatRelativeTime = (value) => {
  const d = toDate(value);
  if (!d) return "-";
  const diff = Math.round((Date.now() - d.getTime()) / 1000);
  const abs = Math.abs(diff);
  const units = [
    ["year", 31536000],
    ["month", 2592000],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  if (abs < 60) return "just now";
  for (const [name, secs] of units) {
    if (abs >= secs) {
      const n = Math.floor(abs / secs);
      const label = `${n} ${name}${n > 1 ? "s" : ""}`;
      return diff > 0 ? `${label} ago` : `in ${label}`;
    }
  }
  return "just now";
};