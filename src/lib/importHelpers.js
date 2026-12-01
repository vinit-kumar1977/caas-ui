export const MAX_IMPORT_FILE_SIZE = 25 * 1024 * 1024; // 25 MB
export const ALLOWED_IMPORT_EXTENSIONS = [".xlsx"];
export const IMPORT_TERMINAL_STATUSES = ["completed", "failed"];

export const validateImportFile = (file) => {
  if (!file) return "Please choose a file.";
  const lower = file.name.toLowerCase();
  if (!ALLOWED_IMPORT_EXTENSIONS.some((ext) => lower.endsWith(ext))) {
    return "Unsupported file type. Please upload an Excel .xlsx file (save .xls / .csv files as .xlsx first).";
  }
  if (file.size === 0) return "This file is empty.";
  if (file.size > MAX_IMPORT_FILE_SIZE) {
    return `File is too large. Maximum size is ${MAX_IMPORT_FILE_SIZE / 1024 / 1024} MB.`;
  }
  return "";
};

export const buildImportFormData = (file) => {
  const fd = new FormData();
  fd.append("file", file); 
  return fd;
};

export const getImportErrorMessage = (error, fallback = "Something went wrong") => {
  const resData = error?.response?.data;
  const details = resData?.error?.details || resData?.errors?.details || resData?.details;
  if (Array.isArray(details) && details.length > 0 && details[0]?.message) {
    return String(details[0].message);
  }
  if (resData?.errors?.message) return String(resData.errors.message);
  if (resData?.error?.message) return String(resData.error.message);
  if (resData?.message) return String(resData.message);
  return error?.message || fallback;
};

const unwrap = (payload, key) => (payload?.[key] === undefined && payload?.data ? payload.data : payload) || {};

export const normalizeImportPreview = (payload) => {
  const d = unwrap(payload, "excelHeaders");
  return {
    fileId: d.fileId,
    filePath: d.filePath,
    headers: (d.excelHeaders || []).map((h) => String(h ?? "").trim()),
    sampleRows: Array.isArray(d.sampleRows) ? d.sampleRows : [],
    totalRows: Number(d.totalRowsApprox ?? d.totalRows ?? 0) || 0,
    dbFields: (d.availableDbFields || []).map((f) => ({
      name: f.key,
      label: f.label || f.key,
      required: !!f.required,
    })),
  };
};

export const normalizeImportStart = (payload) => {
  const d = unwrap(payload, "importId");
  const importId = d.importId || d.id;
  if (!importId) throw new Error("Import started but the server did not return an import id.");
  return { importId, status: d.status };
};

export const normalizeImportStatus = (payload) => {
  const d = unwrap(payload, "status");
  const status = String(d.status || "queued").toLowerCase();
  const total = Number(d.totalRows) || 0;
  const success = Number(d.processedRows) || 0; // server: processedRows = rows saved
  const failed = Number(d.failedRows) || 0;
  const errorLog = Array.isArray(d.errorLog) ? d.errorLog : [];
  return {
    importId: d.id ?? d.importId,
    status,
    isDone: IMPORT_TERMINAL_STATUSES.includes(status),
    total,
    processed: success + failed,
    success,
    failed,
    errors: errorLog.map((m) => (typeof m === "string" ? m : m?.message || JSON.stringify(m))),
  };
};
