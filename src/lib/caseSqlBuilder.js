export const METHOD_PERCENT = 1; // Method 1
export const METHOD_FIXED = 2; // Method 2
export const METHOD_NONE = 0; // only for ELSE -> NULL

export const OPERATORS = [
  { value: ">", label: "greater than (>)" },
  { value: ">=", label: "greater or equal (>=)" },
  { value: "<", label: "less than (<)" },
  { value: "<=", label: "less or equal (<=)" },
  { value: "=", label: "equals (=)" },
  { value: "<>", label: "not equals (<>)" },
  { value: "between", label: "between" },
];

const NUMBER_RE = /^\d+(\.\d+)?$/;
const SIGNED_NUMBER_RE = /^-?\d+(\.\d+)?$/;
const ALIAS_RE = /^[A-Za-z_][A-Za-z0-9_]*$/;

// words the backend translator would reject / treat specially when used as an alias
const RESERVED_ALIASES = new Set([
  "select", "from", "where", "and", "or", "not", "like", "ilike", "in", "is", "null", "as",
  "order", "by", "asc", "desc", "limit", "offset", "distinct", "group", "having", "join",
  "inner", "left", "right", "outer", "cross", "on", "between", "case", "when", "then", "else",
  "end", "true", "false", "exists", "numeric", "text", "int", "integer", "bigint", "date",
  "boolean", "timestamp", "varchar", "cast", "count", "sum", "min", "max", "avg", "lower",
  "upper", "trim", "ltrim", "rtrim", "coalesce", "concat", "length", "substring", "round",
  "nullif", "abs", "ceil", "floor", "t", "c", "r",
]);

const trim = (v) => (typeof v === "string" ? v.trim() : v === undefined || v === null ? "" : String(v).trim());

const sourceRef = (base) => {
  const name = trim(base?.name);
  return base?.kind === "column" ? `c(${name})` : `\${${name}}`;
};

const numeric = (base) => `cast(${sourceRef(base)} as numeric)`;

const quoteText = (value) => `'${value.replace(/'/g, "''")}'`;

/** one WHEN condition. Pushes problems into `errors`, returns the SQL text */
const buildCondition = (base, rule, label, errors) => {
  const isText = rule.valueType === "text";
  const op = rule.op;
  const known = OPERATORS.some((o) => o.value === op);
  if (!known) {
    errors.push(`${label}: choose a condition`);
    return "";
  }

  if (isText) {
    if (op !== "=" && op !== "<>") {
      errors.push(`${label}: text values can only use = or <>`);
      return "";
    }
    const text = trim(rule.value);
    if (!text) {
      errors.push(`${label}: enter a value`);
      return "";
    }
    if (/[\\\r\n\u0000]|\$\{/.test(text)) {
      errors.push(`${label}: value cannot contain backslash, new line or \${...}`);
      return "";
    }
    return `${sourceRef(base)} ${op} ${quoteText(text)}`;
  }

  const v1 = trim(rule.value);
  if (!SIGNED_NUMBER_RE.test(v1)) {
    errors.push(`${label}: enter a valid number`);
    return "";
  }
  if (op === "between") {
    const v2 = trim(rule.value2);
    if (!SIGNED_NUMBER_RE.test(v2)) {
      errors.push(`${label}: enter the "to" number`);
      return "";
    }
    if (Number(v1) > Number(v2)) {
      errors.push(`${label}: "from" must be less than or equal to "to"`);
      return "";
    }
    return `${numeric(base)} between ${v1} and ${v2}`;
  }
  return `${numeric(base)} ${op} ${v1}`;
};

/** THEN / ELSE result for Method 1 / Method 2 */
const buildResult = (base, spec, label, errors) => {
  const method = Number(spec?.method);

  if (method === METHOD_PERCENT) {
    const p = trim(spec.percent);
    if (!NUMBER_RE.test(p)) {
      errors.push(`${label}: enter a valid percentage (Method 1)`);
      return "";
    }
    return `round(${numeric(base)} * ${p} / 100, 2)`;
  }

  if (method === METHOD_FIXED) {
    const a = trim(spec.amount);
    if (!NUMBER_RE.test(a)) {
      errors.push(`${label}: enter a valid fixed amount (Method 2)`);
      return "";
    }
    return a;
  }

  errors.push(`${label}: choose Method 1 or Method 2`);
  return "";
};

/**
 * @returns {{ sql: string, errors: string[] }}  sql is "" when there are errors
 */
export const buildCaseSql = (config) => {
  const errors = [];
  const base = {
    kind: config?.base?.kind === "column" ? "column" : "param",
    name: trim(config?.base?.name),
  };
  const fromRef = trim(config?.fromRef);
  const alias = trim(config?.alias) || "result";
  const rules = Array.isArray(config?.rules) ? config.rules : [];
  const otherwise = config?.otherwise || { method: METHOD_NONE };

  // ---- base field ---------------------------------------------------------
  if (!base.name) errors.push("Enter the base field name (e.g. Basic Salary)");
  else if (base.kind === "param" && (base.name.length > 120 || /[\r\n'"`;\\}]/.test(base.name))) {
    errors.push("Base field name has characters that are not allowed");
  } else if (base.kind === "column" && (base.name.length > 200 || /[()'"`;\\$]/.test(base.name))) {
    errors.push("Base column name has characters that are not allowed");
  }

  // ---- FROM ---------------------------------------------------------------
  if (fromRef) {
    const idx = fromRef.indexOf("@@");
    if (idx <= 0 || idx === fromRef.length - 2 || /[()'"`;\\$]/.test(fromRef) || fromRef.length > 200) {
      errors.push("FROM must look like  Form Name@@Module Name");
    }
  } else if (base.kind === "column") {
    errors.push("A column c(...) needs a form: fill FROM as  Form Name@@Module Name");
  }

  // ---- alias --------------------------------------------------------------
  if (!ALIAS_RE.test(alias) || alias.length > 60 || RESERVED_ALIASES.has(alias.toLowerCase())) {
    errors.push("Result name must be letters/numbers/underscore and not an SQL keyword");
  }

  // ---- rules --------------------------------------------------------------
  if (rules.length === 0) errors.push("Add at least one WHEN condition");
  if (rules.length > 20) errors.push("At most 20 WHEN conditions are allowed");

  const lines = [];
  rules.forEach((rule, i) => {
    const label = `WHEN #${i + 1}`;
    const cond = buildCondition(base, rule, label, errors);
    const res = buildResult(base, rule, label, errors);
    if (cond && res) lines.push(`    when ${cond} then ${res}`);
  });

  // ---- ELSE ---------------------------------------------------------------
  if (Number(otherwise.method) !== METHOD_NONE) {
    const res = buildResult(base, otherwise, "ELSE", errors);
    if (res) lines.push(`    else ${res}`);
  }

  if (errors.length) return { sql: "", errors };

  const sql =
    `select\n  case\n${lines.join("\n")}\n  end as ${alias}` + (fromRef ? `\nfrom t(${fromRef}) limit 1` : "");

  if (sql.length > 2000) return { sql: "", errors: ["Generated SQL is longer than 2000 characters. Remove some conditions."] };
  return { sql, errors: [] };
};

export const newRule = () => ({
  op: ">",
  valueType: "number",
  value: "",
  value2: "",
  method: METHOD_FIXED,
  percent: "",
  amount: "",
});

export const pfExampleConfig = () => ({
  base: { kind: "param", name: "Basic Salary" },
  fromRef: "",
  rules: [{ op: ">", valueType: "number", value: "15000", value2: "", method: METHOD_FIXED, percent: "", amount: "3000" }],
  otherwise: { method: METHOD_PERCENT, percent: "12", amount: "" },
  alias: "pf_amount",
});