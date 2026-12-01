export const VISIBILITY_OPERATORS = [
  { label: "Equals", value: "equals" },
  { label: "Not equals", value: "not_equals" },
  { label: "Is filled", value: "not_empty" },
  { label: "Is empty", value: "is_empty" },
];

export const OPERATORS_WITHOUT_VALUE = ["not_empty", "is_empty"];

const isEmptyValue = (v) =>
  v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);

const toComparable = (v) =>
  v && typeof v === "object" && !Array.isArray(v) ? String(v.key ?? v.value ?? "") : String(v);

const matches = (actual, expected) =>
  Array.isArray(actual)
    ? actual.some((a) => toComparable(a) === String(expected))
    : !isEmptyValue(actual) && toComparable(actual) === String(expected);

export const isConditionValid = (c) =>
  !!c?.field && !!c?.operator && (OPERATORS_WITHOUT_VALUE.includes(c.operator) || !isEmptyValue(c.value));

export const evaluateCondition = (condition, values) => {
  if (!isConditionValid(condition)) return true;
  const actual = values?.[condition.field];

  switch (condition.operator) {
    case "equals":
      return matches(actual, condition.value);
    case "not_equals":
      return !matches(actual, condition.value);
    case "not_empty":
      return !isEmptyValue(actual);
    case "is_empty":
      return isEmptyValue(actual);
    default:
      return true;
  }
};
export const isFieldVisible = (field, values) =>
  !field?.isHidden && !(typeof field?.showIf === "function" && !field.showIf(values));

export const buildShowIf = (condition) =>
  isConditionValid(condition) ? (values) => evaluateCondition(condition, values) : undefined;