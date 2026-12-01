const isNum = (v) => typeof v === "number" && Number.isFinite(v);
const isBlank = (v) => v === undefined || v === null || v === "";

export const DEFAULT_CURRENCY = "INR";

const LOCALE_BY_CURRENCY = { INR: "en-IN", USD: "en-US", EUR: "de-DE", GBP: "en-GB", AED: "en-AE" };

export const getCurrencyConfig = (field) => {
  const c = field?.config?.currencyConfig || {};
  const currencyCode = c.currencyCode || DEFAULT_CURRENCY;
  return {
    currencyCode,
    locale: c.locale || LOCALE_BY_CURRENCY[currencyCode] || "en-US",
    decimalPlaces: isNum(c.decimalPlaces) ? c.decimalPlaces : 2,
    allowNegative: c.allowNegative === true,
  };
};

export const getPercentageConfig = (field) => {
  const c = field?.config?.percentageConfig || {};
  return {
    min: isNum(c.min) ? c.min : 0,
    max: isNum(c.max) ? c.max : 100,
    decimalPlaces: isNum(c.decimalPlaces) ? c.decimalPlaces : 2,
  };
};

export const getRatingConfig = (field) => {
  const c = field?.config?.ratingConfig || {};
  return {
    max: Number(c.max) || 5,
    icon: c.icon || "star",
    color: c.color || "#F59E0B",
    allowHalf: c.allowHalf === true,
  };
};

export const formatCurrency = (value, field) => {
  if (isBlank(value)) return "-";
  const n = Number(value);
  if (!Number.isFinite(n)) return String(value);
  const { currencyCode, locale, decimalPlaces } = getCurrencyConfig(field);
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currencyCode,
      minimumFractionDigits: decimalPlaces,
      maximumFractionDigits: decimalPlaces,
    }).format(n);
  } catch {
    return n.toFixed(decimalPlaces); 
  }
};
export const formatPercentage = (value, field) => {
  if (isBlank(value)) return "-";
  const n = Number(value);
  if (!Number.isFinite(n)) return String(value);
  const { decimalPlaces } = getPercentageConfig(field);
  return `${n.toFixed(decimalPlaces)}%`;
};

export const formatRating = (value, field) => {
  if (isBlank(value)) return "-";
  const { max } = getRatingConfig(field);
  return `${Number(value) || 0} / ${max}`;
};

export const formatNumericField = (fieldType, value, field) => {
  if (fieldType === "currency") return formatCurrency(value, field);
  if (fieldType === "percentage") return formatPercentage(value, field);
  if (fieldType === "rating") return formatRating(value, field);
  return undefined;
};