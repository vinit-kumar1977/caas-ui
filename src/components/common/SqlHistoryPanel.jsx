import { useMemo, useState } from "react";
import { Copy, RotateCcw, X } from "lucide-react";

const fmt = (iso) => {
  if (!iso) return "date unknown";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "date unknown" : d.toLocaleString();
};

const iconBtn =
  "inline-flex items-center gap-1 rounded border border-input bg-background px-1.5 py-0.5 text-[10px] font-medium text-foreground hover:bg-muted disabled:pointer-events-none disabled:opacity-40";

const SqlHistoryPanel = ({ history = [], current = "", canRestore = true, onRestore, onClose }) => {
  const [copied, setCopied] = useState(null);

  const rows = useMemo(
    () => history.map((v, i) => ({ ...v, index: i })).reverse(),
    [history]
  );
  const edits = Math.max(history.length - 1, 0);
  const currentText = (current || "").trim();

  const copy = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(index);
      setTimeout(() => setCopied(null), 1200);
    } catch {

    }
  };

  return (
    <div className="space-y-2 border-b bg-background p-3 text-[11px]">
      <div className="flex items-center justify-between gap-2">
        <div className="font-semibold text-foreground normal-case">
          SQL history
          <span className="ml-2 font-normal text-muted-foreground">
            Original + {edits} {edits === 1 ? "edit" : "edits"}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close history"
          className="inline-flex size-6 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="size-3.5" />
        </button>
      </div>

      <div className="max-h-64 space-y-2 overflow-auto pr-1">
        {rows.map((v) => {
          const isOriginal = v.index === 0;
          const isCurrent = v.sql.trim() === currentText;
          return (
            <div key={v.index} className="rounded-md border bg-muted/20 p-2 normal-case">
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                    isOriginal ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-violet-500/15 text-violet-700 dark:text-violet-300"
                  }`}
                >
                  {isOriginal ? "Original" : `Edit ${v.index}`}
                </span>
                {isCurrent && <span className="text-[10px] font-semibold text-primary">● in editor now</span>}
                <span className="text-muted-foreground">
                  {fmt(v.at)}
                  {v.by ? ` · ${v.by}` : ""}
                </span>
                <span className="ml-auto inline-flex gap-1">
                  <button type="button" className={iconBtn} onClick={() => copy(v.sql, v.index)} disabled={!v.sql}>
                    <Copy className="size-3" /> {copied === v.index ? "Copied" : "Copy"}
                  </button>
                  {canRestore && (
                    <button
                      type="button"
                      className={iconBtn}
                      onClick={() => onRestore?.(v.sql)}
                      disabled={isCurrent}
                    >
                      <RotateCcw className="size-3" /> Restore
                    </button>
                  )}
                </span>
              </div>
              <pre className="max-h-28 overflow-auto whitespace-pre-wrap break-words rounded border bg-background p-1.5 font-mono text-[11px] leading-5">
                {v.sql || "(empty / cleared)"}
              </pre>
            </div>
          );
        })}
      </div>
      <p className="text-[10px] text-muted-foreground normal-case">
        Restore only puts the SQL back in the editor — click “Update Field” to save it.
      </p>
    </div>
  );
};

export default SqlHistoryPanel;