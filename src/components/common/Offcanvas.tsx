import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { LoaderCircle } from "lucide-react";
import { formatDateTime } from "@/hooks/dateTimeFormats";

export const OffcanvasLoader = ({ type = "skeleton" }) => {
  if (type === "spinner") {
    return (
      <div className="flex min-h-[200px] items-center justify-center">
        <LoaderCircle className="h-7 w-7 animate-spin text-blue-600 motion-reduce:animate-none" />
      </div>
    );
  }

  return (
    <div className="space-y-4 p-2 animate-pulse motion-reduce:animate-none">
      <div className="h-5 w-1/3 rounded bg-muted" />
      <div className="space-y-2">
        <div className="h-10 w-full rounded bg-muted" />
        <div className="h-10 w-full rounded bg-muted" />
        <div className="h-10 w-3/4 rounded bg-muted" />
      </div>
      <div className="h-32 w-full rounded bg-muted" />
      <div className="flex gap-3">
        <div className="h-9 w-24 rounded bg-muted" />
        <div className="h-9 w-24 rounded bg-muted" />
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
  const [isMounted, setIsMounted] = useState(open);
  const shouldRender = open || isMounted;
  const [visible, setVisible] = useState(false);
  const hasAudit = audit?.createdAt || audit?.updatedAt;

  useEffect(() => {
    if (open) {
      if (!isMounted) {
        const frame = requestAnimationFrame(() => setIsMounted(true));
        return () => cancelAnimationFrame(frame);
      }

      let secondFrame;
      const firstFrame = requestAnimationFrame(() => {
        secondFrame = requestAnimationFrame(() => {
          setVisible(true);
        });
      });

      return () => {
        cancelAnimationFrame(firstFrame);
        if (secondFrame !== undefined) cancelAnimationFrame(secondFrame);
      };
    }

    if (!isMounted) return undefined;

    const frame = requestAnimationFrame(() => setVisible(false));
    const timer = setTimeout(() => setIsMounted(false), 300);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [open, isMounted]);

  const [isMobile, setIsMobile] = useState(() => (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(max-width: 767px)").matches
  ));

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return undefined;
    }

    const mediaQuery = window.matchMedia("(max-width: 767px)");

    const handleResize = () => {
      setIsMobile(mediaQuery.matches);
    };

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleResize);
      return () => mediaQuery.removeEventListener("change", handleResize);
    }

    mediaQuery.addListener(handleResize);
    return () => mediaQuery.removeListener(handleResize);
  }, []);

  if (!shouldRender) return null;

  const validWidths = Array.from(
    { length: 20 },
    (_, index) => `${(index + 1) * 5}%`
  );

  const selectedWidth = validWidths.includes(width) ? width : "50%";

  const sideClasses =
    side === "left"
      ? `left-0 ${visible ? "translate-x-0" : "-translate-x-full"}`
      : `right-0 ${visible ? "translate-x-0" : "translate-x-full"}`;
  const panelBaseClasses = `fixed top-0 bottom-0 bg-card flex flex-col min-w-0 will-change-transform
    transition-[transform,box-shadow] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none
    ${visible ? "duration-300 shadow-2xl" : "duration-200 shadow-none"}`;

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div
        className={`absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-[opacity,backdrop-filter] duration-300 ease-out motion-reduce:transition-none ${visible ? "opacity-100" : "opacity-0"
          }`}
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
        <div
          className={`flex items-center justify-between border-b border-border p-1 transition-all duration-500 ease-out motion-reduce:transition-none ${visible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-1"
            }`}
          style={{ transitionDelay: visible ? "120ms" : "0ms" }}
        >
          <div className="min-w-0">
            <h6 className="pl-1 text-[12px] font-bold text-foreground">
              {title}
            </h6>

            {subtitle && (
              <p className="mt-0 pl-1 text-[11px] text-muted-foreground">
                {subtitle}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="shrink-0 rounded-full p-2 text-muted-foreground transition-all duration-200 ease-out hover:rotate-90 hover:bg-accent hover:text-foreground active:scale-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 motion-reduce:transition-none motion-reduce:hover:rotate-0"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div
          className={`min-h-0 flex-1 overflow-y-auto p-2 transition-all duration-500 ease-out motion-reduce:transition-none ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
            }`}
          style={{ transitionDelay: visible ? "180ms" : "0ms" }}
        >
          {loading ? (
            <OffcanvasLoader type="skeleton" />
          ) : (
            <div className="animate-in fade-in duration-300">{children}</div>
          )}
        </div>

        {hasAudit && (
          <footer
            className={`shrink-0 border-t border-border bg-muted px-1 py-1 sm:px-2 transition-all duration-500 ease-out motion-reduce:transition-none ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1"
              }`}
            style={{ transitionDelay: visible ? "240ms" : "0ms" }}
          >
            <div className="flex flex-col gap-1 text-[9px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              {audit.createdAt && (
                <div className="flex min-w-0 flex-wrap items-center gap-1">
                  <span className="font-semibold text-muted-foreground">
                    Created At:
                  </span>
                  <span className="break-words">
                    {formatDateTime(audit.createdAt)}
                  </span>
                </div>
              )}

              {audit.updatedAt && (
                <div className="flex min-w-0 flex-wrap items-center gap-1 sm:justify-end">
                  <span className="font-semibold text-muted-foreground">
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