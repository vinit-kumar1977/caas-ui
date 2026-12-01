import React, { useEffect, useState } from "react";
import { Copy, Check, ChevronDown, ChevronUp } from "lucide-react";

const DEFAULT_LIMITS = { cell: 50, detail: 150 };

const Readmore = ({
  text,
  description,
  maxLength,
  variant = "cell",
  maxWidth,
  fallback = "-",
  className = "",
}) => {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const raw = text !== undefined ? text : description;
  const value =
    typeof raw === "string" || typeof raw === "number" ? String(raw).replace(/\r\n?/g, "\n") : "";
  const isEmpty = value.trim() === "";
  const limit = maxLength ?? DEFAULT_LIMITS[variant] ?? DEFAULT_LIMITS.cell;
  const isLong = !isEmpty && value.length > limit;

  useEffect(() => {
    setOpen(false);
  }, [value]);

  if (isEmpty) {
    return fallback === null ? null : <span className={className}>{fallback}</span>;
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      console.error("Failed to copy description:", error);
    }
  };

  return (
    <div
      className={`relative ${maxWidth ? "" : "max-w-[550px]"}`}
      style={maxWidth ? { maxWidth: `min(${maxWidth}px, 85vw)` } : undefined}
    >
      <div className="flex min-w-0 items-center gap-1">
        <span
          className={`min-w-0 flex-1 truncate text-muted-foreground ${className}`}
          title={!isLong ? value : undefined}
        >
          {value}
        </span>

        {isLong && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setOpen((prev) => !prev);
            }}
            aria-expanded={open}
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap
              text-[10px] font-semibold text-blue-600 hover:text-blue-700"
          >
            {open ? "Read Less" : "Read More"}
            {open ? 
            <ChevronUp size={12} />
             : <ChevronDown size={12} />
            }
          </button>
        )}
      </div>

      {open && isLong && (
        <>
          <button
            type="button"
            aria-label="Close description popup"
            className="fixed inset-0 z-40 cursor-default"
            onClick={(e) => {
              e.stopPropagation();
              setOpen(false);
            }}
          />

          <div
            className="absolute left-0 top-full z-50 mt-0
              w-[min(550px,calc(100vw-2rem))] max-w-[calc(100vw-2rem)]
              rounded border border-slate-200 bg-white p-0 pl-2 pr-3.5
              shadow-xl"
          >
            <button
              type="button"
              onClick={handleCopy}
              title="Copy description"
              aria-label="Copy description"
              className="absolute right-1 top-1 rounded p-0
                text-emerald-500 transition hover:bg-slate-100"
            >
              {copied ? <Check size={10} /> : <Copy size={12} />}
            </button>

            <span className="whitespace-pre-wrap break-words pr-1
              text-[10px] leading-7 text-slate-800">
              {value}
            </span>
          </div>
        </>
      )}
    </div>
  );
};

export default Readmore;