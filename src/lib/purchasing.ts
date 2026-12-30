import { codeLabel } from "@/lib/inventory";

export const toNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

// Money: 2 decimals, grouped. Currency is tenant-specific, so no symbol.
export const formatAmount = (value) => {
  if (value === null || value === undefined || value === "") return "-";
  const number = Number(value);
  return Number.isNaN(number)
    ? String(value)
    : number.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

// "PENDING_REVIEW" / "pending_review" → "Pending Review".
export const humanize = (value) =>
  value ? String(value).replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase()) : "-";

export const lineAmount = (quantity, price) => toNumber(quantity) * toNumber(price);

const round2 = (n) => Math.round(n * 100) / 100;

/** PR estimate: Σ quantity × estimated unit price. */
export const prEstimate = (items = []) =>
  items.reduce((sum, line) => sum + lineAmount(line.quantity, line.estimatedUnitPrice), 0);

export const poLineCalc = (line = {}) => {
  const gross = lineAmount(line.orderedQuantity, line.unitPrice);
  const hasAmount = line.discountAmount !== "" && line.discountAmount !== null && line.discountAmount !== undefined;
  const rawDiscount = hasAmount ? toNumber(line.discountAmount) : (gross * toNumber(line.discountPercent)) / 100;
  const discount = round2(Math.max(0, rawDiscount));
  const taxable = gross - discount;
  const noGst = line.gstApplicable === "no" || line.gstApplicable === false;
  const tax = noGst ? 0 : round2((taxable * toNumber(line.taxPercent)) / 100);
  const charges = toNumber(line.freightCharges) + toNumber(line.loadingCharges) + toNumber(line.otherCharges);
  return { gross, discount, taxable, tax, charges, total: round2(taxable + tax + charges) };
};

/** PO totals from its lines. `subTotal` is after discount. */
export const poTotals = (items = []) => {
  const totals = items.reduce(
    (t, line) => {
      const c = poLineCalc(line);
      return {
        subTotal: t.subTotal + c.taxable,
        discountTotal: t.discountTotal + c.discount,
        taxTotal: t.taxTotal + c.tax,
        chargesTotal: t.chargesTotal + c.charges,
        grandTotal: t.grandTotal + c.total,
      };
    },
    { subTotal: 0, discountTotal: 0, taxTotal: 0, chargesTotal: 0, grandTotal: 0 }
  );
  return totals;
};

// Prefer the server's stored totals; fall back to computing from the lines.
export const documentTotals = (po) => {
  const computed = poTotals(po?.items ?? []);
  const pick = (...values) => values.find((value) => value !== null && value !== undefined && value !== "");
  return {
    subTotal: toNumber(pick(po?.subTotal, computed.subTotal)),
    discountTotal: toNumber(pick(po?.discountAmount, computed.discountTotal)),
    taxTotal: toNumber(pick(po?.taxAmount, po?.taxTotal, po?.totalTax, computed.taxTotal)),
    chargesTotal: toNumber(pick(po?.chargesAmount, computed.chargesTotal)),
    grandTotal: toNumber(pick(po?.totalAmount, po?.grandTotal, po?.total, computed.grandTotal)),
  };
};

/** Outstanding quantity on a PO line: ordered minus what has already been accepted. */
export const pendingQuantity = (line) =>
  Math.max(toNumber(line?.orderedQuantity) - toNumber(line?.receivedQuantity), 0);

// Lines may embed their item (`line.item`) or only carry `itemId`; `itemLookup` covers the latter.
export const lineItem = (line, itemLookup) => line?.item || itemLookup?.get(line?.itemId) || null;

export const lineItemLabel = (line, itemLookup) => {
  const item = lineItem(line, itemLookup);
  return item ? codeLabel(item.name, item.code) : line?.itemName || line?.itemId || "-";
};

export const lineUnit = (line, itemLookup) => lineItem(line, itemLookup)?.unit?.unit || "";

// Related records may come embedded or as an id; lookups resolve the id case.
export const relatedLabel = (embedded, id, lookup) => {
  const record = embedded || lookup?.get(id);
  return record ? codeLabel(record.name, record.code) : id || "-";
};

export const getApiErrorMessage = (error, fallback = "Something went wrong") => {
  const data = error?.response?.data;
  const details = data?.error?.details || data?.errors?.details || data?.details;
  if (Array.isArray(details) && details[0]?.message) return String(details[0].message);
  if (typeof data?.error === "string") return data.error;
  return String(data?.errors?.message || data?.error?.message || data?.message || error?.message || fallback);
};

// Optional numeric inputs: blank stays out of the request body.
export const optionalNumber = (value) => (value === "" || value === null || value === undefined ? undefined : Number(value));

// `<input type="date">` value → "YYYY-MM-DD"; keeps date-only strings as-is.
export const dateOnly = (value) => (value ? String(value).slice(0, 10) : "");