// Query-key prefixes per resource. List (`/list`) endpoints feed the dropdowns and are
// cached under their own keys, so they have to be invalidated alongside the main list.
export const INVENTORY_KEYS = {
  units: ["unit-masters"],
  itemGroups: ["item-groups", "item-groups/list"],
  items: ["item-masters", "item-masters/list"],
  warehouses: ["warehouses", "warehouses/list"],
  locations: ["warehouses/locations", "warehouses/locations/list"],
  stock: ["inventories", "inventories/stock"],
  alerts: ["low-stock-alerts", "low-stock-alerts/active"],
  suppliers: ["suppliers", "suppliers/list"],
  purchaseRequests: ["purchase-requests"],
  purchaseOrders: ["purchase-orders"],
  goodsReceipts: ["goods-receipt-notes"],
};

export const invalidateInventory = (queryClient, ...groups) => {
  groups.flat().forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
};

// The list endpoints take `filters` as a JSON array of { field, operator, value }.
export const toFiltersParam = (conditions = []) => {
  const active = conditions.filter(
    (condition) => condition && condition.value !== undefined && condition.value !== null && condition.value !== ""
  );
  return active.length ? JSON.stringify(active) : undefined;
};

export const ACTIVE_STATUS_FILTER = toFiltersParam([{ field: "status", operator: "equal", value: "active" }]);

// Drops empty values on create. On edit, fields listed in `clearable` are sent as null
// so the backend clears them; other empty fields are left out of the partial update.
export const cleanBody = (formData, { isEditMode = false, clearable = [], allowedFields = null } = {}) => {
  const body = {};
  const keys = allowedFields
    ? allowedFields.map((f) => (typeof f === 'string' ? f : f.name))
    : Object.keys(formData);
  keys.forEach((key) => {
    const value = formData[key];
    const isEmpty = value === undefined || value === null || value === "";
    if (isEmpty) {
      if (isEditMode && clearable.includes(key)) body[key] = null;
      return;
    }
    body[key] = typeof value === "string" ? value.trim() : value;
  });
  return body;
};

// Rows of a paginated payload: `payload[listKey]`, or the first array in it when an
// endpoint names its list differently (e.g. `supplier` vs `suppliers`).
export const pickList = (payload, listKey) => {
  if (!payload || typeof payload !== "object") return undefined;
  if (Array.isArray(payload)) return payload;
  if (listKey && Array.isArray(payload[listKey])) return payload[listKey];
  return Object.values(payload).find(Array.isArray);
};

export const mergeOptions = (...lists) => {
  const map = new Map();
  lists.flat().forEach((option) => {
    if (option?.value && !map.has(option.value)) map.set(option.value, option);
  });
  return Array.from(map.values());
};

export const formatQuantity = (value) => {
  if (value === null || value === undefined || value === "") return "-";
  const number = Number(value);
  return Number.isNaN(number) ? String(value) : number.toLocaleString(undefined, { maximumFractionDigits: 4 });
};

export const formatRate = (value) => {
  if (value === null || value === undefined || value === "") return "-";
  const number = Number(value);
  return Number.isNaN(number)
    ? String(value)
    : number.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

export const codeLabel = (name, code) => (code ? `${name || "-"} (${code})` : name || "-");

const INVENTORY_OPERATORS = {
  contains: "like",
  equals: "equal",
  notEquals: "not_equal",
  greaterThan: "greater_than",
  greaterThanOrEqual: "greater_than_equal",
  lessThan: "less_than",
  lessThanOrEqual: "less_than_equal",
  before: "less_than",
  after: "greater_than",
  between: "between",
  in: "in",
  empty: "is_null",
  notEmpty: "is_not_null",
};

const dayStart = (d) => `${d}T00:00:00.000Z`;
const dayEnd = (d) => `${d}T23:59:59.999Z`;
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * @param {string} field      
 * @param {{operator:string, value?:any}} normalized  
 * @param {string} fieldType  
 * @returns {{field, operator, value?}|{error:string}}
 */
export const columnFilterToInventory = (field, normalized, fieldType = "text") => {
  const { operator, value } = normalized;
  const mapped = INVENTORY_OPERATORS[operator];
  if (!mapped) return { error: `"${operator}" filter is not supported on this table.` };

  if (fieldType === "date" && DATE_ONLY.test(String(value))) {
    if (operator === "equals") return { field, operator: "between", value: [dayStart(value), dayEnd(value)] };
    if (operator === "before") return { field, operator: "less_than", value: dayStart(value) };
    if (operator === "after") return { field, operator: "greater_than", value: dayEnd(value) };
  }
  if (fieldType === "date" && operator === "between" && Array.isArray(value)) {
    return {
      field,
      operator: "between",
      value: value.map((v, i) => (DATE_ONLY.test(String(v)) ? (i === 0 ? dayStart(v) : dayEnd(v)) : v)),
    };
  }

  const condition = { field, operator: mapped };
  if (value !== undefined) condition.value = value;
  return condition;
};