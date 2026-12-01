import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import {
  FileSpreadsheet,
  FileText,
  Download,
  Mail,
  Check,
  Loader2,
  ListChecks,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { notify } from "@/components/Notify";
import {
  EXPORT_FORMATS,
  EXPORT_SCOPE,
  EXPORT_DELIVERY,
  EXPORT_EMAIL_TARGET,
  executeExport,
} from "@/services/exportService";

// mask a real email for display, e.g. johndoe@gmail.com -> jo***@gmail.com
const maskEmail = (email = "") => {
  const [name, domain] = email.split("@");
  if (!domain) return email;
  const visible = name.slice(0, 2);
  return `${visible}${"*".repeat(Math.max(name.length - 2, 3))}@${domain}`;
};

const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

export default function ExportModal({
  isOpen,
  onClose,
  moduleName = "Records",
  exportColumns = [],
  filteredCount = 0,
  selectedCount = 0,
  filters = {},
  selectedRowIds = [],
}) {
  const { user } = useSelector((state) => state.auth || {});
  const loggedInEmail = user?.email || "";

  const [format, setFormat] = useState(EXPORT_FORMATS.EXCEL);
  const [scope, setScope] = useState(EXPORT_SCOPE.FILTERED);
  const [checkedColumns, setCheckedColumns] = useState({});
  const [delivery, setDelivery] = useState(EXPORT_DELIVERY.DOWNLOAD);
  const [emailTarget, setEmailTarget] = useState(EXPORT_EMAIL_TARGET.SELF);
  const [otherEmails, setOtherEmails] = useState("");
  const [loading, setLoading] = useState(false);

  // reset form every time the modal is (re)opened
  useEffect(() => {
    if (!isOpen) return;
    setFormat(EXPORT_FORMATS.EXCEL);
    setScope(selectedCount > 0 ? EXPORT_SCOPE.SELECTED : EXPORT_SCOPE.FILTERED);
    setCheckedColumns(
      exportColumns.reduce((acc, col) => ({ ...acc, [col.key]: true }), {})
    );
    setDelivery(EXPORT_DELIVERY.DOWNLOAD);
    setEmailTarget(EXPORT_EMAIL_TARGET.SELF);
    setOtherEmails("");
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const selectedColumnKeys = useMemo(
    () => Object.keys(checkedColumns).filter((key) => checkedColumns[key]),
    [checkedColumns]
  );

  const allColumnsChecked = selectedColumnKeys.length === exportColumns.length;

  const toggleColumn = (key) =>
    setCheckedColumns((prev) => ({ ...prev, [key]: !prev[key] }));

  const toggleAllColumns = () =>
    setCheckedColumns(
      exportColumns.reduce(
        (acc, col) => ({ ...acc, [col.key]: !allColumnsChecked }),
        {}
      )
    );

  const otherEmailList = otherEmails
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);

  const isEmailStepValid =
    delivery !== EXPORT_DELIVERY.EMAIL ||
    emailTarget === EXPORT_EMAIL_TARGET.SELF ||
    (otherEmailList.length > 0 && otherEmailList.every(isValidEmail));

  const canSubmit = selectedColumnKeys.length > 0 && isEmailStepValid;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setLoading(true);

    const emails =
      delivery === EXPORT_DELIVERY.EMAIL
        ? emailTarget === EXPORT_EMAIL_TARGET.SELF
          ? [loggedInEmail]
          : otherEmailList
        : [];

    try {
      const result = await executeExport({
        module: moduleName,
        format,
        scope,
        columns: selectedColumnKeys,
        filters,
        recordIds: selectedRowIds,
        delivery,
        emails,
      });

      if (delivery === EXPORT_DELIVERY.EMAIL) {
        notify({
          type: "success",
          message: "Export sent",
          description: `Sent to ${result.sentTo.join(", ")}`,
        });
      } else {
        notify({
          type: "success",
          message: "Export ready",
          description: `${result.fileName} has been downloaded.`,
        });
      }
      onClose?.();
    } catch (err) {
      notify({ type: "error", message: "Export failed", description: err?.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose?.()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-[15px]">Export {moduleName}</DialogTitle>
          <DialogDescription className="text-[11px]">
            Choose a format, the data to include, and how you'd like to receive it.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-0.5">
          {/* Format */}
          <div>
            <p className="text-[11px] font-semibold text-slate-600 mb-1.5">Format</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { key: EXPORT_FORMATS.EXCEL, label: "Excel (.xlsx)", icon: FileSpreadsheet },
                { key: EXPORT_FORMATS.PDF, label: "PDF (.pdf)", icon: FileText },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = format === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setFormat(opt.key)}
                    className={`flex items-center gap-1.5 px-2 py-1.5 rounded border text-[11px] font-medium transition-colors ${
                      active
                        ? "bg-primary text-white border-primary"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <Icon size={14} />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scope */}
          <div>
            <p className="text-[11px] font-semibold text-slate-600 mb-1.5">Data to export</p>
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => setScope(EXPORT_SCOPE.FILTERED)}
                className={`w-full flex items-center justify-between px-2 py-1.5 rounded border text-left transition-colors ${
                  scope === EXPORT_SCOPE.FILTERED
                    ? "border-primary bg-primary/5"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <span className="text-[11px] font-medium text-slate-700">
                  All filtered records
                </span>
                <span className="text-[10px] text-slate-500">{filteredCount} rows</span>
              </button>

              <button
                type="button"
                disabled={selectedCount === 0}
                onClick={() => setScope(EXPORT_SCOPE.SELECTED)}
                title={selectedCount === 0 ? "Select rows in the table first" : undefined}
                className={`w-full flex items-center justify-between px-2 py-1.5 rounded border text-left transition-colors ${
                  selectedCount === 0
                    ? "border-slate-200 opacity-40 cursor-not-allowed"
                    : scope === EXPORT_SCOPE.SELECTED
                    ? "border-primary bg-primary/5"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <span className="text-[11px] font-medium text-slate-700">
                  Selected rows only
                </span>
                <span className="text-[10px] text-slate-500">{selectedCount} rows</span>
              </button>
            </div>
          </div>

          {/* Columns */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <p className="text-[11px] font-semibold text-slate-600">Columns</p>
              <button
                type="button"
                onClick={toggleAllColumns}
                className="flex items-center gap-1 text-[10px] font-medium text-primary hover:opacity-80"
              >
                <ListChecks size={12} />
                {allColumnsChecked ? "Clear all" : "Select all"}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1 max-h-32 overflow-y-auto border border-slate-200 rounded p-1.5">
              {exportColumns.map((col) => {
                const checked = !!checkedColumns[col.key];
                return (
                  <button
                    key={col.key}
                    type="button"
                    onClick={() => toggleColumn(col.key)}
                    className="flex items-center gap-1.5 px-1 py-1 rounded hover:bg-slate-50 text-left"
                  >
                    <span
                      className={`flex items-center justify-center w-3.5 h-3.5 rounded-sm border shrink-0 ${
                        checked
                          ? "bg-primary border-primary"
                          : "bg-white border-slate-300"
                      }`}
                    >
                      {checked && <Check size={10} className="text-white" />}
                    </span>
                    <span className="text-[11px] text-slate-700 truncate">
                      {col.label}
                    </span>
                  </button>
                );
              })}
              {exportColumns.length === 0 && (
                <p className="text-[10px] text-slate-400 col-span-2 px-1 py-1">
                  No exportable columns configured for this module.
                </p>
              )}
            </div>
          </div>

          {/* Delivery */}
          <div>
            <p className="text-[11px] font-semibold text-slate-600 mb-1.5">Deliver via</p>
            <div className="grid grid-cols-2 gap-2 mb-2">
              {[
                { key: EXPORT_DELIVERY.DOWNLOAD, label: "Download", icon: Download },
                { key: EXPORT_DELIVERY.EMAIL, label: "Email", icon: Mail },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = delivery === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setDelivery(opt.key)}
                    className={`flex items-center gap-1.5 px-2 py-1.5 rounded border text-[11px] font-medium transition-colors ${
                      active
                        ? "bg-primary text-white border-primary"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <Icon size={14} />
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {delivery === EXPORT_DELIVERY.EMAIL && (
              <div className="space-y-2 bg-slate-50 border border-slate-200 rounded p-2">
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setEmailTarget(EXPORT_EMAIL_TARGET.SELF)}
                    className={`flex-1 px-2 py-1 rounded text-[10.5px] font-medium border transition-colors ${
                      emailTarget === EXPORT_EMAIL_TARGET.SELF
                        ? "bg-primary text-white border-primary"
                        : "bg-white text-slate-600 border-slate-200"
                    }`}
                  >
                    My email
                  </button>
                  <button
                    type="button"
                    onClick={() => setEmailTarget(EXPORT_EMAIL_TARGET.OTHER)}
                    className={`flex-1 px-2 py-1 rounded text-[10.5px] font-medium border transition-colors ${
                      emailTarget === EXPORT_EMAIL_TARGET.OTHER
                        ? "bg-primary text-white border-primary"
                        : "bg-white text-slate-600 border-slate-200"
                    }`}
                  >
                    Other email
                  </button>
                </div>

                {emailTarget === EXPORT_EMAIL_TARGET.SELF ? (
                  <p className="text-[10.5px] text-slate-500 px-0.5">
                    Sending to{" "}
                    <span className="font-medium text-slate-700">
                      {loggedInEmail ? maskEmail(loggedInEmail) : "your account email"}
                    </span>
                  </p>
                ) : (
                  <input
                    type="text"
                    value={otherEmails}
                    onChange={(e) => setOtherEmails(e.target.value)}
                    placeholder="name@example.com, name2@example.com"
                    className="w-full h-7 px-2 text-[11px] border border-slate-200 rounded outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 bg-white"
                  />
                )}
                {emailTarget === EXPORT_EMAIL_TARGET.OTHER &&
                  otherEmails.trim() &&
                  !isEmailStepValid && (
                    <p className="text-[10px] text-red-500 px-0.5">
                      Enter one or more valid, comma-separated email addresses.
                    </p>
                  )}
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" size="sm" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={!canSubmit || loading}>
            {loading ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                {delivery === EXPORT_DELIVERY.EMAIL ? "Sending..." : "Exporting..."}
              </>
            ) : delivery === EXPORT_DELIVERY.EMAIL ? (
              "Send Export"
            ) : (
              "Export"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
