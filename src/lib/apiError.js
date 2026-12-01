const GENERIC_MESSAGES = new Set([
  "One or more fields are invalid.",
  "Validation failed",
  "Bad Request",
]);

const UNKNOWN_FIELD_RE = /Field "([^"]+)"(?: \([^)]*\))? (?:referenced in the formula )?does not exist/i;

const toArray = (v) => (Array.isArray(v) ? v : v ? [v] : []);

const collectDetailMessages = (details) => {
  const out = [];
  toArray(details).forEach((d) => {
    if (typeof d === "string") return out.push(d);
    toArray(d?.errors).forEach((e) => out.push(typeof e === "string" ? e : e?.message));
    if (d?.message) out.push(d.message);
  });
  return out.filter(Boolean).map(String);
};

const quoteList = (items) => {
  const q = items.map((i) => `"${i}"`);
  if (q.length <= 1) return q.join("");
  return `${q.slice(0, -1).join(", ")} and ${q[q.length - 1]}`;
};

// Rewrites known technical messages into plain language and removes duplicates.
const friendly = (messages) => {
  const unknown = [];
  const rest = [];
  messages.forEach((m) => {
    const match = m.match(UNKNOWN_FIELD_RE);
    if (match) unknown.push(match[1]);
    else rest.push(m);
  });

  const out = [];
  const uniqueUnknown = [...new Set(unknown)];
  if (uniqueUnknown.length) {
    const many = uniqueUnknown.length > 1;
    out.push(
      `The formula uses ${quoteList(uniqueUnknown)}, which ${
        many ? "don't match any fields" : "doesn't match any field"
      } in this module. Please check the field names in your formula.`
    );
  }
  return [...out, ...new Set(rest)];
};

export const getApiErrorMessage = (error, fallback = "Something went wrong") => {
  const data = error?.response?.data;
  const err = data?.error;

  const details = err?.details || data?.errors?.details || data?.details;
  const detailMessages = friendly(collectDetailMessages(details));
  if (detailMessages.length) return detailMessages.slice(0, 3).join("\n");

  const top =
    (typeof err === "string" ? err : err?.message) ||
    data?.errors?.message ||
    data?.message ||
    "";
  if (top && !GENERIC_MESSAGES.has(String(top))) return String(top);

  if (error?.code === "ECONNABORTED") return "The request timed out. Please try again.";
  if (error && !error.response && error.request) return "Network error. Please check your connection.";

  return top ? String(top) : fallback;
};