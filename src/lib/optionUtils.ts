
const toKey = (value) =>
  value !== null && typeof value === "object" ? (value.key ?? value.value) : value;
export const getMissingOptionValues = (selected, options = []) => {
  if (selected === undefined || selected === null || selected === "") return [];

  const list = (Array.isArray(selected) ? selected : [selected])
    .map(toKey)
    .filter((v) => v !== undefined && v !== null && v !== "");

  const available = new Set(options.map((o) => String(toKey(o?.value ?? o))));
  return list.filter((v) => !available.has(String(v)));
};