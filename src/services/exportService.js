import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import api from "@/services/api";
import moduleApi from "@/services/moduleApi";

const EXPORT_TIMEOUT_MS = Number(import.meta.env.VITE_EXPORT_TIMEOUT_MS) || 180000;
const EXPORT_BASE = import.meta.env.VITE_EXPORT_BASE_PATH || "/exports";

export const deriveExportColumns = (
  tableColumns = [],
  { exclude = [], extra = [] } = {}
) => {
  const derived = tableColumns
    .filter(
      (col) =>
        col.accessorKey &&
        typeof col.header === "string" &&
        !exclude.includes(col.accessorKey)
    )
    .map((col) => ({ key: col.accessorKey, label: col.header }));

  return [...derived, ...extra];
};

// supports simple dot-notation keys too, e.g. "address.city"
const getCellValue = (row, key) =>
  key.split(".").reduce((val, k) => (val == null ? val : val[k]), row);

const formatCellValue = (value) => {
  if (value == null) return "";
  if (value instanceof Date) return value.toLocaleDateString();
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) {
    // e.g. tenant.products = [{ id, name }, ...] -> "Product A, Product B"
    return value
      .map((item) => {
        if (item == null) return "";
        if (typeof item === "object") return item.label ?? item.name ?? JSON.stringify(item);
        return String(item);
      })
      .filter(Boolean)
      .join(", ");
  }
  if (typeof value === "object") {
    if (typeof value.displayValue === "string" && value.displayValue) return value.displayValue;
    // dynamic-module / select fields often store { label, value } or { name }
    if ("label" in value) return value.label ?? "";
    if ("name" in value) return value.name ?? "";
    return JSON.stringify(value);
  }
  return String(value);
};

/**
 * Exports `data` to a real .xlsx file and downloads it, using `columns` as
 * the (dynamic, per-module) field list -> header row.
 */
export const exportToExcel = (data = [], columns = [], fileName = "export", { asBase64 = false } = {}) => {
  const rows = data.map((row) => {
    const record = {};
    columns.forEach((col) => {
      record[col.label] = formatCellValue(getCellValue(row, col.key));
    });
    return record;
  });

  const worksheet = XLSX.utils.json_to_sheet(rows, {
    header: columns.map((c) => c.label),
  });
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Export");
  if (asBase64) {
    return {
      fileName: `${fileName}.xlsx`,
      mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      contentBase64: XLSX.write(workbook, { type: "base64", bookType: "xlsx" }),
    };
  }
  XLSX.writeFile(workbook, `${fileName}.xlsx`);
};

export const exportToPDF = (data = [], columns = [], fileName = "export", title = "", { asBase64 = false } = {}) => {
  const orientation = columns.length > 5 ? "landscape" : "portrait";
  const doc = new jsPDF({ orientation, unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 24;
  const availableWidth = pageWidth - marginX * 2;
  const heading = title || fileName.replace(/-/g, " ");
  const generatedOn = new Date().toLocaleString();

  const colCount = Math.max(columns.length, 1);
  const colWidth = availableWidth / colCount;
  // more columns -> less room per column -> smaller font, down to a
  // readable floor of 5pt
  const fontSize =
    colWidth >= 70 ? 8 : colWidth >= 50 ? 7 : colWidth >= 35 ? 6 : 5;

  const columnStyles = columns.reduce((styles, _col, index) => {
    styles[index] = { cellWidth: colWidth };
    return styles;
  }, {});

  autoTable(doc, {
    head: [columns.map((c) => c.label)],
    body: data.map((row) =>
      columns.map((c) => formatCellValue(getCellValue(row, c.key)))
    ),
    startY: 56,
    margin: { top: 40, left: marginX, right: marginX, bottom: 30 },
    tableWidth: availableWidth,
    columnStyles,
    styles: {
      fontSize,
      cellPadding: 3,
      overflow: "linebreak", // wraps by word, only breaks mid-word if a single word truly can't fit
      valign: "middle",
    },
    headStyles: {
      fillColor: [106, 0, 228], // matches --primary
      textColor: 255,
      fontStyle: "bold",
      fontSize,
      halign: "left",
    },
    alternateRowStyles: {
      fillColor: [248, 248, 251],
    },
    theme: "grid",
  });

  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);

    doc.setFontSize(13);
    doc.setTextColor(30, 30, 30);
    doc.text(heading, marginX, 28);

    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text(`${data.length} record${data.length === 1 ? "" : "s"} · Generated ${generatedOn}`, marginX, 42);

    doc.text(
      `Page ${i} of ${pageCount}`,
      pageWidth - marginX,
      doc.internal.pageSize.getHeight() - 14,
      { align: "right" }
    );
  }

  if (asBase64) {
    return {
      fileName: `${fileName}.pdf`,
      mimeType: "application/pdf",
      contentBase64: doc.output("datauristring").split(",")[1],
    };
  }
  doc.save(`${fileName}.pdf`);
};



export const buildExportRows = (data = [], columns = []) =>
  data.map((row) => {
    const record = {};
    columns.forEach((col) => {
      record[col.key] = formatCellValue(getCellValue(row, col.key));
    });
    return record;
  });


export const fetchAllRows = async ({
  endpoint,
  params = {},
  pickRows,
  client = "auto",
  pageSize,
}) => {
  const rows = [];
  let page = 1;
  let totalPage = 1;

  const sizes = pageSize
    ? [pageSize]
    : [pageSizeByEndpoint.get(endpoint), ...PAGE_SIZES].filter(
        (v, i, arr) => v && arr.indexOf(v) === i,
      );
  let sizeIndex = 0;

  const request = async (limit) => {
    const config = { params: { ...params, page, limit }, timeout: 120000 };

    if (client === "module") return (await moduleApi.get(`/${endpoint}`, config)).data;
    if (client === "api") return (await api.get(`/${endpoint}`, config)).data;

    // remember which service owns this endpoint
    const known = clientByEndpoint.get(endpoint);
    const order = known === "module" ? [moduleApi, api] : [api, moduleApi];
    let lastErr;
    for (const http of order) {
      try {
        const { data } = await http.get(`/${endpoint}`, config);
        clientByEndpoint.set(endpoint, http === moduleApi ? "module" : "api");
        return data;
      } catch (err) {
        lastErr = err;
        if (err?.response?.status !== 404) throw err;
      }
    }
    throw lastErr;
  };

  do {
    let body;
    try {
      body = await request(sizes[sizeIndex]);
    } catch (err) {
      if (err?.response?.status === 400 && page === 1 && sizeIndex < sizes.length - 1) {
        sizeIndex += 1;
        continue;
      }
      throw err;
    }

    if (page === 1) pageSizeByEndpoint.set(endpoint, sizes[sizeIndex]);

    const batch = pickRows(body) || [];
    for (const item of Array.isArray(batch) ? batch : []) rows.push(item);
    totalPage = body?.meta?.pagination?.totalPage || 1;
    if (batch.length === 0) break;
    page += 1;
  } while (page <= totalPage);

  return rows;
};

const PAGE_SIZES = [100, 50, 20, 10];
const pageSizeByEndpoint = new Map();
const clientByEndpoint = new Map();

export const detectListSource = (queryClient, pageRows = []) => {
  if (!queryClient || !pageRows.length) return null;
  const first = pageRows[0];
  let best = null;

  for (const query of queryClient.getQueryCache().findAll({ type: "active" })) {
    const [endpoint, listParams] = query.queryKey || [];
    // list queries look like [endpoint, { page, limit, ...filters }]
    if (typeof endpoint !== "string") continue;
    if (!listParams || typeof listParams !== "object" || Array.isArray(listParams)) continue;

    const body = query.state?.data;
    if (!body || typeof body !== "object") continue;

    const candidates = [];
    if (Array.isArray(body.data)) candidates.push({ rows: body.data, pick: (r) => r?.data });
    if (body.data && typeof body.data === "object") {
      for (const key of Object.keys(body.data)) {
        if (Array.isArray(body.data[key])) {
          candidates.push({ rows: body.data[key], pick: (r) => r?.data?.[key] });
        }
      }
    }

    for (const { rows, pick } of candidates) {
      if (!rows.length) continue;
      let score = 0;
      if (rows[0] === first) score = 3; // same objects the table shows
      else if (first?.id != null && rows[0]?.id === first.id && rows.length === pageRows.length) score = 2; // table maps the rows
      if (score && (!best || score > best.score)) {
        const { page, limit, ...params } = listParams;
        best = {
          score,
          endpoint,
          params,
          pickRows: pick,
          total: body.meta?.pagination?.totalRecord,
        };
      }
    }
  }
  return best;
};

export const emailExport = async ({
  module,
  title,
  query,
  format = "excel", // "excel" | "pdf" | "csv"
  columns = [],
  rows,
  filters,
  search,
  sort,
  recipients = [],
  subject,
  message,
}) => {
  const res = await moduleApi.post(
    `${EXPORT_BASE}/${module}/email`,
    {
      format,
      title,
      query,
      fields: columns.map(({ key, label }) => ({ key, label })),
      fieldOrder: columns.map((c) => c.key),
      rows,
      filters,
      search,
      sort,
      email: { recipients: recipients.join(","), subject, message },
    },
    { timeout: EXPORT_TIMEOUT_MS }
  );
  return res.data;
};


export const downloadServerExport = async ({
  module,
  title,
  format = "excel",
  columns = [],
  query,
  filters,
  search,
  sort,
}) => {
  try {
    const res = await moduleApi.get(`${EXPORT_BASE}/${module}/download`, {
      params: {
        format,
        ...(title ? { title } : {}),
        fields: JSON.stringify(columns.map(({ key, label }) => ({ key, label }))),
        fieldOrder: JSON.stringify(columns.map((c) => c.key)),
        ...(query ? { query: JSON.stringify(query) } : {}),
        ...(filters ? { filters: JSON.stringify(filters) } : {}),
        ...(search ? { search } : {}),
        ...(sort ? { sort: JSON.stringify(sort) } : {}),
      },
      responseType: "blob",
      timeout: 600000,
    });

    const disposition = res.headers?.["content-disposition"] || "";
    const name =
      /filename="?([^"]+)"?/i.exec(disposition)?.[1] ||
      `${module}.${format === "pdf" ? "pdf" : "xlsx"}`;

    const url = URL.createObjectURL(res.data);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    return { fileName: name };
  } catch (err) {
    if (err?.response?.status === 404) err.unsupported = true;
    throw err;
  }
};