
import { notify } from "@/components/Notify";

const CANONICAL_OPERATORS = [
  "contains", "equals", "notEquals", "startsWith", "endsWith",
  "greaterThan", "greaterThanOrEqual", "lessThan", "lessThanOrEqual",
  "between", "empty", "notEmpty", "before", "after", "in", "notIn",
];

// ColumnFilter emits "notin" (lower case); the backend expects "notIn".
const OPERATOR_LOOKUP = Object.fromEntries(CANONICAL_OPERATORS.map((op) => [op.toLowerCase(), op]));

// Text columns are string columns on the backend: no range operators there.
const TEXT_OPERATORS = [
  "contains", "startsWith", "endsWith", "equals", "notEquals", "in", "notIn", "empty", "notEmpty",
];

const OPERATOR_LABELS = {
  greaterThan: "Greater Than",
  greaterThanOrEqual: "Greater Than or Equal",
  lessThan: "Less Than",
  lessThanOrEqual: "Less Than or Equal",
  between: "Between",
};

const NO_VALUE_OPERATORS = ["empty", "notEmpty"];
const LIST_OPERATORS = ["in", "notIn"];

const isBlank = (v) => v === undefined || v === null || String(v).trim() === "";
const splitList = (value) =>
  (Array.isArray(value) ? value : String(value ?? "").split(","))
    .map((v) => String(v).trim())
    .filter(Boolean);

const isNumberType = (fieldType) => ["number", "currency", "percentage"].includes(fieldType);

export const normalizeColumnFilter = ({ operator, value, fieldType = "text" } = {}) => {
  if (!operator) return null;

  const op = OPERATOR_LOOKUP[String(operator).toLowerCase()];
  if (!op) return { error: `Filter operator '${operator}' is not supported.` };

  if (fieldType === "text" && !TEXT_OPERATORS.includes(op)) {
    return {
      error: `"${OPERATOR_LABELS[op] || op}" is not supported on a text column. Use Contains, Equals, Starts With, Ends With, In or Not In.`,
    };
  }

  if (NO_VALUE_OPERATORS.includes(op)) return { operator: op };

  if (op === "between") {
    const parts = splitList(value);
    if (parts.length !== 2) {
      return { error: "Between needs two values separated by a comma, e.g. 10,20" };
    }
    if (isNumberType(fieldType) && parts.some((p) => !Number.isFinite(Number(p)))) {
      return { error: "Enter valid numbers for Between." };
    }
    return { operator: op, value: parts };
  }

  if (LIST_OPERATORS.includes(op)) {
    const list = splitList(value);
    if (!list.length) return null;
    if (isNumberType(fieldType) && list.some((p) => !Number.isFinite(Number(p)))) {
      return { error: "Enter valid numbers." };
    }
    return { operator: op, value: list };
  }

  if (isBlank(value)) return null;
  const single = String(value).trim();
  if (isNumberType(fieldType) && !Number.isFinite(Number(single))) {
    return { error: "Enter a valid number." };
  }
  return { operator: op, value: single };
};

/** Shows the error (if any) and returns true when the filter can be used. */
export const notifyIfInvalid = (normalized) => {
  if (normalized?.error) {
    notify({ type: "error", message: normalized.error });
    return true;
  }
  return false;
};

/** { name: {operator, value}, ... } -> JSON string for the `filters` query param (or undefined). */
export const buildFiltersParam = (columnFilters = {}) => {
  const conditions = Object.entries(columnFilters).map(([field, filter]) => ({ field, ...filter }));
  return conditions.length ? JSON.stringify(conditions) : undefined;
};
