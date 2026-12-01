// Which dynamic-form field types can be searched / filtered on the records list.
// Mirrors the backend list (common/constants/fieldSearchFilter.constants.ts) - keep both in sync.
//
// kind -> how the value is compared:
//   text | number | date | select | multiSelect | boolean
// A type that is not listed (image, video, file, password, rich-text, address, user, team,
// lookup, relationship, geolocation, json, formula ...) has no meaningful text/range
// comparison, so it never shows up in the Search menu or the column Filter.
const FIELD_FILTER_KIND = {
  text: "text",
  textarea: "text",
  url: "text",
  email: "text",
  phone: "text",
  time: "text",
  sequence: "text",
  "qr-code": "text",
  "bar-code": "text",

  number: "number",
  currency: "number",
  percentage: "number",
  rating: "number",
  duration: "number",
  counter: "number",
  auto: "number",

  date: "date",
  datetime: "date",

  select: "select",
  radio: "select",
  "multi-select": "multiSelect",

  checkbox: "boolean",
};

export const getFieldFilterKind = (fieldType) => FIELD_FILTER_KIND[fieldType];

/** Filter popover is available for every supported kind. */
export const isFieldFilterSupported = (fieldType) => getFieldFilterKind(fieldType) !== undefined;

/** Free-text search; a true/false toggle is filter-only. */
export const isFieldSearchSupported = (fieldType) => {
  const kind = getFieldFilterKind(fieldType);
  return kind !== undefined && kind !== "boolean";
};

// <ColumnFilter> understands: text | number | date | select | boolean
export const toColumnFilterType = (kind) => (kind === "multiSelect" ? "select" : kind || "text");

// options saved on a field: [{ key, label }] (or plain strings) -> [{ value, label }]
export const toFilterOptions = (options) =>
  (Array.isArray(options) ? options : [])
    .map((opt) => {
      if (opt === null || opt === undefined) return null;
      if (typeof opt === "object") {
        const value = opt.key ?? opt.value;
        return value === undefined || value === null ? null : { value: String(value), label: String(opt.label ?? value) };
      }
      return { value: String(opt), label: String(opt) };
    })
    .filter(Boolean);