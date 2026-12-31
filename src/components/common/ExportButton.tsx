import { useState, useRef, useEffect, useMemo } from "react";
import {
  PiExportBold,
  PiFilePdfBold,
  PiFileXlsBold,
  PiEnvelopeSimpleBold,
  PiXBold,
} from "react-icons/pi";
import { useSelector } from "react-redux";
import { useQueryClient } from "@tanstack/react-query";
import {
  exportToExcel,
  exportToPDF,
  emailExport,
  buildExportRows,
  detectListSource,
  fetchAllRows,
  downloadServerExport,
} from "@/services/exportService";
import { notify } from "@/components/Notify";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_RECIPIENTS = 20;
const serverUnsupported = new Set();

export default function ExportButton({
  moduleName = "export",
  data = [],
  columns = [],
  fetchAll,
  serverModule,
  totalRecords,
  filters,
  search,
  sort,
}) {
  const loggedInEmail = useSelector((state) => state.auth?.user?.email) || "";

  const [open, setOpen] = useState(false);
  const [showEmailTooltip, setShowEmailTooltip] = useState(false);
  const [scope, setScope] = useState("page"); // "page" | "all"
  const [busy, setBusy] = useState(false);
  const [busyKey, setBusyKey] = useState(null); 

  // email popover
  const [emailFormat, setEmailFormat] = useState("excel");
  const [includeMine, setIncludeMine] = useState(true);
  const [recipients, setRecipients] = useState([]); // extra addresses (chips)
  const [draft, setDraft] = useState("");

  const dropdownRef = useRef(null);

  const queryClient = useQueryClient();

  // auto-detect the list behind this table, so no page needs any extra prop
  const auto = useMemo(
    () => (open && !serverModule ? detectListSource(queryClient, data) : null),
    [open, serverModule, queryClient, data],
  );

  const effectiveFetchAll = useMemo(() => {
    if (fetchAll) return fetchAll;
    if (!auto?.endpoint) return null;

    return async () => {
      const rows = await fetchAllRows({
        endpoint: auto.endpoint,
        params: auto.params,
        pickRows: auto.pickRows,
      });

      // table maps rows before showing them: make sure the raw rows give the same cells
      if (auto.score < 3 && rows.length && data.length) {
        const match = rows.find((r) => r?.id === data[0]?.id);
        const same =
          match &&
          JSON.stringify(buildExportRows([match], columns)) ===
            JSON.stringify(buildExportRows([data[0]], columns));
        if (!same) {
          throw new Error(
            "All data can't be built automatically for this page. Use 'This page', or pass a fetchAll prop.",
          );
        }
      }
      return rows;
    };
  }, [fetchAll, auto, data, columns]);

  const totalShown = totalRecords ?? auto?.total;
  // backend module key for single-request "All data" (explicit prop, or the detected list)
  const serverKey = serverModule || auto?.endpoint;
  const canExportAll = !!fetchAll || !!serverKey;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
        setShowEmailTooltip(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // <module-name>-<YYYY-MM-DD>, e.g. sub-modules-2026-10-13
  const today = new Date();
  const todayStamp = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const fileBaseName = (moduleName || "export").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const exportFileName = `${fileBaseName}-${todayStamp}`;
  const scopeLabel = scope === "all" ? "all data" : "this page";

  /* ------------------------------ recipients ------------------------------ */
  const addRecipients = (text) => {
    const parts = text
      .split(/[,;\s]+/)
      .map((p) => p.trim().toLowerCase())
      .filter(Boolean);
    if (!parts.length) return;
    setRecipients((prev) => {
      const next = [...prev];
      parts.forEach((p) => {
        if (!next.includes(p)) next.push(p);
      });
      return next;
    });
    setDraft("");
  };

  const removeRecipient = (email) =>
    setRecipients((prev) => prev.filter((e) => e !== email));

  const onDraftKeyDown = (e) => {
    if (["Enter", ",", ";", " ", "Tab"].includes(e.key) && draft.trim()) {
      e.preventDefault();
      addRecipients(draft);
    } else if (e.key === "Backspace" && !draft && recipients.length) {
      setRecipients((prev) => prev.slice(0, -1));
    }
  };

  const onDraftPaste = (e) => {
    const text = e.clipboardData.getData("text");
    if (/[,;\s]/.test(text)) {
      e.preventDefault();
      addRecipients(text);
    }
  };

  // everything typed so far, including text still in the input box
  const pendingDraft = draft.trim().toLowerCase();
  const allRecipients = [
    ...new Set([
      ...(includeMine && loggedInEmail ? [loggedInEmail.toLowerCase()] : []),
      ...recipients,
      ...(pendingDraft ? [pendingDraft] : []),
    ]),
  ];
  const invalidRecipients = allRecipients.filter((e) => !EMAIL_REGEX.test(e));
  const canSend =
    allRecipients.length > 0 &&
    invalidRecipients.length === 0 &&
    allRecipients.length <= MAX_RECIPIENTS &&
    !busy;

  /* -------------------------------- actions -------------------------------- */
  const loadRows = async () => {
    if (scope === "all") {
      if (!effectiveFetchAll) return null; // only valid for serverModule email
      return await effectiveFetchAll();
    }
    return data;
  };

  const handleExport = async (type) => {
    if (type === "email") {
      setShowEmailTooltip((prev) => !prev);
      return;
    }

    if (!columns.length) {
      notify({ type: "warning", message: "No columns configured", description: "This module has no export columns set up yet." });
      return;
    }
    if (scope === "all" && !canExportAll) {
      notify({ type: "warning", message: "All data not available", description: "Exporting all data is not set up for this page yet." });
      return;
    }

    setBusyKey(type);
    setBusy(true);
    try {
      // "All data": ask the server first - ONE request, no matter how many rows
      if (scope === "all" && serverKey && !serverUnsupported.has(serverKey)) {
        try {
          await downloadServerExport({
            module: serverKey,
            title: moduleName,
            fileName: exportFileName,
            format: type === "pdf" ? "pdf" : "excel",
            columns,
            query: serverModule ? undefined : auto?.params,
            filters,
            search,
            sort,
          });
          notify({ type: "success", message: `${type === "pdf" ? "PDF" : "Excel"} exported`, description: "All data exported." });
          setOpen(false);
          return;
        } catch (err) {
          if (!err?.unsupported || serverModule) throw err;
          serverUnsupported.add(serverKey);
          // never page from the browser: it means hundreds of API calls
          if (!fetchAll) {
            throw new Error(
              `All data export is not available on the server for "${serverKey}". Use "This page".`,
              { cause: err },
            );
          }
        }
      }

      const rows = await loadRows();
      if (!rows?.length) {
        notify({ type: "warning", message: "Nothing to export", description: "There is no data to export right now." });
        return;
      }

      if (type === "pdf") exportToPDF(rows, columns, exportFileName, moduleName);
      else exportToExcel(rows, columns, exportFileName);

      notify({
        type: "success",
        message: `${type === "pdf" ? "PDF" : "Excel"} exported`,
        description: `${rows.length} record${rows.length === 1 ? "" : "s"} exported (${scopeLabel}).`,
      });
      setOpen(false);
    } catch (err) {
      notify({
        type: "error",
        message: "Export failed",
        description: err?.response?.data?.message || err?.message,
      });
    } finally {
      setBusy(false);
      setBusyKey(null);
    }
  };

  const handleEmailSend = async () => {
    if (!canSend) return;
    if (!columns.length) {
      notify({ type: "warning", message: "No columns configured", description: "This module has no export columns set up yet." });
      return;
    }
    if (scope === "all" && !canExportAll) {
      notify({ type: "warning", message: "All data not available", description: "Exporting all data is not set up for this page yet." });
      return;
    }

    setBusyKey("email");
    setBusy(true);
    try {
      let sent = false;

      // "All data": the server fetches every row and mails it - ONE request
      if (scope === "all" && serverKey && !serverUnsupported.has(serverKey)) {
        try {
          await emailExport({
            module: serverKey,
            title: moduleName,
            format: emailFormat,
            columns,
            query: serverModule ? undefined : auto?.params,
            filters,
            search,
            sort,
            recipients: allRecipients,
            subject: `${moduleName} Export`,
          });
          sent = true;
        } catch (err) {
          if (err?.response?.status !== 404 || serverModule) throw err;
          serverUnsupported.add(serverKey);
          // never page from the browser: it means hundreds of API calls
          if (!fetchAll) {
            throw new Error(
              `All data export is not available on the server for "${serverKey}". Use "This page".`,
              { cause: err },
            );
          }
        }
      }

      if (!sent) {
        const source = await loadRows();
        if (!source?.length) {
          notify({ type: "warning", message: "Nothing to export", description: "There is no data to export right now." });
          return;
        }

        await emailExport({
          module: serverModule || fileBaseName,
          title: moduleName,
          format: emailFormat,
          columns,
          rows: buildExportRows(source, columns),
          filters,
          search,
          sort,
          recipients: allRecipients,
          subject: `${moduleName} Export`,
        });
      }

      notify({
        type: "success",
        message: "Export sent",
        description: `Sent to ${allRecipients.join(", ")}`,
      });
      setRecipients([]);
      setDraft("");
      setShowEmailTooltip(false);
      setOpen(false);
    } catch (err) {
      notify({
        type: "error",
        message: "Could not send export",
        description: err?.response?.data?.message || err?.message,
      });
    } finally {
      setBusy(false);
      setBusyKey(null);
    }
  };

  /* ---------------------------------- UI ---------------------------------- */
  const exportOptions = [
    { key: "pdf", label: "Export", icon: PiFilePdfBold },
    { key: "excel", label: "Export", icon: PiFileXlsBold },
    { key: "email", label: "Send", icon: PiEnvelopeSimpleBold },
  ];

  const scopeOptions = [
    { key: "page", label: "This page", hint: `${data.length} rows`, disabled: false },
    {
      key: "all",
      label: "All data",
      hint: totalShown != null ? `${totalShown} rows` : "every record",
      disabled: !canExportAll,
    },
  ];

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Export Button */}
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          setShowEmailTooltip(false);
        }}
        title="Export"
        className="
          bg-white
          border border-slate-200
          text-slate-600
          hover:bg-slate-50
          px-1 py-1
          rounded
          shadow-sm
          transition-all
          shrink-0
        "
      >
        <PiExportBold size={12} />
      </button>

      {/* Export Dropdown */}
      {open && (
        <div
          className="
            absolute right-0 top-full mt-1
            w-52
            bg-white
            border border-slate-200
            rounded
            shadow-sm
            z-50
          "
        >
          <div className="p-1">
            {/* Scope: current page vs all data */}
            <p style={{ fontSize: "9px" }} className="px-1 pb-0.5 font-semibold text-slate-500 uppercase tracking-wide">
              Data to export
            </p>
            <div className="grid grid-cols-2 gap-1 mb-1">
              {scopeOptions.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  disabled={opt.disabled || busy}
                  title={opt.disabled ? "All data is not set up for this page yet" : undefined}
                  onClick={() => setScope(opt.key)}
                  className={`px-1.5 py-1 rounded border text-left transition-colors ${
                    opt.disabled
                      ? "opacity-40 cursor-not-allowed border-slate-200"
                      : scope === opt.key
                      ? "bg-primary text-white border-primary"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <span className="block font-medium" style={{ fontSize: "10px" }}>{opt.label}</span>
                  <span className="block opacity-80" style={{ fontSize: "9px" }}>{opt.hint}</span>
                </button>
              ))}
            </div>

            {exportOptions.map((option) => {
              const Icon = option.icon;
              const isEmail = option.key === "email";

              return (
                <div key={option.key} className="relative">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleExport(option.key)}
                    className="
                      group
                      w-full
                      flex items-center gap-1
                      px-1.5 py-1
                      rounded
                      text-left
                      hover:bg-primary
                      transition-colors
                      disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent
                    "
                  >
                    <div
                      className="
                        flex items-center justify-center
                        w-5 h-5 rounded
                        bg-slate-100
                        group-hover:bg-white/20
                      "
                    >
                      <Icon size={14} className="text-slate-600 group-hover:text-white" />
                    </div>

                    <p className="text-slate-700 group-hover:text-white font-medium" style={{ fontSize: "10px" }}>
                      {option.label}
                      {busy && busyKey === option.key ? (isEmail ? " – sending…" : " – preparing…") : ""}
                    </p>
                  </button>

                  {/* Email Popover */}
                  {isEmail && showEmailTooltip && (
                    <div
                      className="
                        absolute
                        sm:right-full
                        max-sm:right-1
                        max-sm:top-28
                        sm:top-1/2
                        -translate-y-1/2
                        mr-1
                        w-72
                        bg-white
                        border border-slate-200
                        rounded
                        shadow-sm
                        p-1.5
                        z-[60]
                      "
                    >
                      {/* Header */}
                      <div className="flex items-center justify-between mb-1">
                        <p style={{ fontSize: "10px" }} className="font-semibold text-slate-700">
                          Send export by email <span className="font-normal text-slate-400">({scopeLabel})</span>
                        </p>
                        <button
                          type="button"
                          onClick={() => setShowEmailTooltip(false)}
                          className="flex items-center justify-center w-4 h-4 rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                          aria-label="Close"
                        >
                          <PiXBold size={10} className="text-red-500 font-bold" />
                        </button>
                      </div>

                      {/* Format */}
                      <div className="flex gap-1 mb-1">
                        {[
                          { key: "excel", label: "Excel" },
                          { key: "pdf", label: "PDF" },
                        ].map((f) => (
                          <button
                            key={f.key}
                            type="button"
                            onClick={() => setEmailFormat(f.key)}
                            className={`flex-1 h-5 rounded border text-[10px] font-medium transition-colors ${
                              emailFormat === f.key
                                ? "bg-primary text-white border-primary"
                                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>

                      {/* My email */}
                      {loggedInEmail && (
                        <label className="flex items-center gap-1 mb-1 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={includeMine}
                            onChange={(e) => setIncludeMine(e.target.checked)}
                            className="accent-primary"
                          />
                          <span className="text-[10px] text-slate-600 truncate">
                            Send to me ({loggedInEmail})
                          </span>
                        </label>
                      )}

                      {/* Other recipients: any number of emails */}
                      <div
                        className="
                          flex flex-wrap items-center gap-1
                          min-h-6 max-h-24 overflow-y-auto
                          px-1 py-0.5
                          border border-slate-200 rounded
                          focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/20
                        "
                      >
                        {recipients.map((email) => (
                          <span
                            key={email}
                            className={`inline-flex items-center gap-0.5 rounded px-1 text-[10px] ${
                              EMAIL_REGEX.test(email)
                                ? "bg-primary/10 text-primary"
                                : "bg-red-50 text-red-600"
                            }`}
                          >
                            {email}
                            <button
                              type="button"
                              onClick={() => removeRecipient(email)}
                              aria-label={`Remove ${email}`}
                              className="hover:opacity-70"
                            >
                              <PiXBold size={8} />
                            </button>
                          </span>
                        ))}
                        <input
                          type="text"
                          value={draft}
                          onChange={(e) => setDraft(e.target.value)}
                          onKeyDown={onDraftKeyDown}
                          onPaste={onDraftPaste}
                          onBlur={() => draft.trim() && addRecipients(draft)}
                          placeholder={recipients.length ? "Add another email" : "Type email, press Enter"}
                          className="flex-1 min-w-24 h-5 text-[11px] outline-none bg-transparent"
                          autoFocus
                        />
                      </div>

                      {invalidRecipients.length > 0 && (
                        <p className="text-[10px] text-red-500 px-0.5 mt-0.5">
                          Invalid email: {invalidRecipients.join(", ")}
                        </p>
                      )}
                      {allRecipients.length > MAX_RECIPIENTS && (
                        <p className="text-[10px] text-red-500 px-0.5 mt-0.5">
                          Maximum {MAX_RECIPIENTS} recipients.
                        </p>
                      )}
                      {allRecipients.length > 0 && invalidRecipients.length === 0 && (
                        <p className="text-[10px] text-slate-400 px-0.5 mt-0.5">
                          Will be sent to {allRecipients.length} recipient{allRecipients.length === 1 ? "" : "s"}.
                        </p>
                      )}

                      {/* Send Button */}
                      <button
                        type="button"
                        onClick={handleEmailSend}
                        disabled={!canSend}
                        className="
                          w-full mt-2 h-5 rounded bg-primary text-white
                          text-[11px] font-medium hover:opacity-90
                          disabled:opacity-40 disabled:cursor-not-allowed
                        "
                      >
                        {busy ? "Sending..." : "Send Export"}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}