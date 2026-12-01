import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { LoaderCircle } from "lucide-react";
import { formatDateTime } from "@/hooks/dateTimeFormats";

export const OffcanvasLoader = ({ type = "skeleton" }) => {
  if (type === "spinner") {
    return (
      <div className="flex min-h-[200px] items-center justify-center">
        <LoaderCircle className="h-7 w-7 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-4 p-2 animate-pulse">
      <div className="h-5 w-1/3 rounded bg-slate-200" />
      <div className="space-y-2">
        <div className="h-10 w-full rounded bg-slate-100" />
        <div className="h-10 w-full rounded bg-slate-100" />
        <div className="h-10 w-3/4 rounded bg-slate-100" />
      </div>
      <div className="h-32 w-full rounded bg-slate-100" />
      <div className="flex gap-3">
        <div className="h-9 w-24 rounded bg-slate-200" />
        <div className="h-9 w-24 rounded bg-slate-100" />
      </div>
    </div>
  );
};

const Offcanvas = ({
  open,
  onClose,
  title,
  subtitle,
  children,
  side = "left",
  width = "50%",
  loading = false,
  audit = null,
}) => {
  const [shouldRender, setShouldRender] = useState(open);
  const [visible, setVisible] = useState(false);
  const hasAudit = audit?.createdAt || audit?.updatedAt;
  const [drawerSide, setDrawerSide] = useState("left");
  useEffect(() => {
    if (open) {
      setDrawerSide(side);
    }
  }, [open, drawerSide]);

  useEffect(() => {
    let timer;

    if (open) {
      setShouldRender(true);

      const frame = requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setVisible(true);
        });
      });

      return () => cancelAnimationFrame(frame);
    }

    setVisible(false);

    timer = setTimeout(() => {
      setShouldRender(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [open]);

  const [isMobile, setIsMobile] = useState(
    window.matchMedia("(max-width: 767px)").matches
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 767px)");

    const handleResize = (event) => {
      setIsMobile(event.matches);
    };

    mediaQuery.addEventListener("change", handleResize);

    return () => {
      mediaQuery.removeEventListener("change", handleResize);
    };
  }, []);

  if (!shouldRender) return null;

  const validWidths = Array.from(
    { length: 20 },
    (_, index) => `${(index + 1) * 5}%`
  );

  const selectedWidth = validWidths.includes(width) ? width : "50%";

  const sideClasses =
    drawerSide === "left"
      ? `left-0 ${visible ? "translate-x-0" : "-translate-x-full"}`
      : `right-0 ${visible ? "translate-x-0" : "translate-x-full"}`;

  const panelBaseClasses =
    "fixed top-0 bottom-0 bg-white shadow-2xl flex flex-col min-w-0 transition-transform duration-300 ease-in-out";

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div
        className={`absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity duration-300 ease-in-out ${visible ? "opacity-100" : "opacity-0"
          }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Offcanvas panel */}
      <div
        className={`${panelBaseClasses} ${sideClasses}`}
        style={{
          width: isMobile ? "100%" : selectedWidth,
          maxWidth: "100vw",
        }}
        role="dialog"
        aria-modal="true"
        aria-label={title || "Panel"}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 p-1">
          <div className="min-w-0">
            <h6 className="pl-1 text-[12px] font-bold text-slate-800">
              {title}
            </h6>

            {subtitle && (
              <p className="mt-0 pl-1 text-[11px] text-slate-500">
                {subtitle}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="shrink-0 rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {loading ? (
            <OffcanvasLoader type="skeleton" />
          ) : (
            children
          )}
        </div>

        {hasAudit && (
          <footer className="shrink-0 border-t border-slate-200 bg-slate-50 px-1 py-1 sm:px-2">
            <div className="flex flex-col gap-1 text-[9px] text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              {audit.createdAt && (
                <div className="flex min-w-0 flex-wrap items-center gap-1">
                  <span className="font-semibold text-slate-600">
                    Created At:
                  </span>
                  <span className="break-words">
                    {formatDateTime(audit.createdAt)}
                  </span>
                </div>
              )}

              {audit.updatedAt && (
                <div className="flex min-w-0 flex-wrap items-center gap-1 sm:justify-end">
                  <span className="font-semibold text-slate-600">
                    Last Modified At:
                  </span>
                  <span className="break-words">
                    {formatDateTime(audit.updatedAt)}
                  </span>
                </div>
              )}
            </div>
          </footer>
        )}
      </div>
    </div>
  );
};

export default Offcanvas;