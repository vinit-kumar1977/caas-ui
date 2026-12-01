
import { toast } from "sonner";
import {
  CheckCircle2,
  AlertCircle,
  Info,
  AlertTriangle,
} from "lucide-react";

const toastStyles = {
  success: {
    icon: CheckCircle2,
    className:
      "!border-emerald-200 !bg-emerald-50 !text-emerald-900",
    iconClass: "text-emerald-600",
  },
  error: {
    icon: AlertCircle,
    className: "!border-red-200 !bg-red-50 !text-red-900",
    iconClass: "text-red-600",
  },
  warning: {
    icon: AlertTriangle,
    className: "!border-amber-200 !bg-amber-50 !text-amber-900",
    iconClass: "text-amber-600",
  },
  info: {
    icon: Info,
    className: "!border-blue-200 !bg-blue-50 !text-blue-900",
    iconClass: "text-blue-600",
  },
};

const positions = {
  "right-top": "top-right",
  "right-bottom": "bottom-right",
  "left-top": "top-left",
  "left-bottom": "bottom-left",
  "center-top": "top-center",
  "center-bottom": "bottom-center",
  "center-center": "center-center",
};

const toSafeText = (value) => {
  if (value == null) return undefined;

  if (typeof value === "object") {
    return value.message || JSON.stringify(value);
  }

  return String(value);
};

export const notify = (args) => {
  const payload = typeof args === "string" ? { message: args } : (args || {});
  const {
    type = "info",
    message,
    description = null,
    duration = 4000,
    position = "right-bottom",
  } = payload;
  const style = toastStyles[type] || toastStyles.info;
  const Icon = style.icon;

  const safeMessage = toSafeText(message) || "Notification";
  const safeDescription = toSafeText(description);

  const options = {
    description: safeDescription,
    duration,
    closeButton: true,
    className: [
      "!w-fit !max-w-[calc(100vw-24px)]",
      "!rounded !border !px-3 !py-2 !pr-10",
      "!shadow-lg !shadow-slate-900/5",
      style.className,
    ].join(" "),
    icon: <Icon size={14} strokeWidth={2.2} />,
    classNames: {
      title: "!text-[12px] !font-semibold !leading-4",
      description: "!mt-0.5 !text-[11px] !leading-4 !opacity-75",
      icon: "!mr-0 !flex !items-center",
      closeButton:
        "!left-auto !right-2 !top-1/2 !-translate-y-1/2 !translate-x-0 !rounded-full",
    },
  };

  const toastMethod = {
    success: toast.success,
    error: toast.error,
    warning: toast.warning,
    info: toast.info,
  }[type] || toast.info;

  if (position === "center-center") {
    return toast.custom(
      (id) => (
        <div
          className={[
            "fixed left-1/2 top-1/2 z-[9999]",
            "-translate-x-1/2 -translate-y-1/2",
            "w-fit max-w-[calc(100vw-24px)]",
            "rounded border px-3 py-2 pr-10 shadow-lg",
            style.className,
          ].join(" ")}
          role={type === "error" ? "alert" : "status"}
        >
          <div className="flex items-center gap-2">
            <Icon
              size={14}
              strokeWidth={2.2}
              className={`shrink-0 ${style.iconClass}`}
            />
            <div className="min-w-0">
              <p className="text-[12px] font-semibold leading-4">
                {safeMessage}
              </p>
              {safeDescription && (
                <p className="mt-0.5 text-[11px] leading-4 opacity-75">
                  {safeDescription}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => toast.dismiss(id)}
            className="absolute right-1 top-1 flex size-4 items-center justify-center rounded hover:bg-black/5"
          >
            <span className="text-sm">×</span>
          </button>
        </div>
      ),
      { duration }
    );
  }

  return toastMethod(safeMessage, {
    ...options,
    position: positions[position] || "top-right",
  });
};

notify.success = (message, description = null, options = {}) => {
  if (typeof message === "object" && message !== null && !message.$$typeof) {
    return notify({ type: "success", ...message });
  }
  return notify({ type: "success", message, description, ...options });
};

notify.error = (message, description = null, options = {}) => {
  if (typeof message === "object" && message !== null && !message.$$typeof) {
    return notify({ type: "error", ...message });
  }
  return notify({ type: "error", message, description, ...options });
};

notify.warning = (message, description = null, options = {}) => {
  if (typeof message === "object" && message !== null && !message.$$typeof) {
    return notify({ type: "warning", ...message });
  }
  return notify({ type: "warning", message, description, ...options });
};

notify.info = (message, description = null, options = {}) => {
  if (typeof message === "object" && message !== null && !message.$$typeof) {
    return notify({ type: "info", ...message });
  }
  return notify({ type: "info", message, description, ...options });
};

export default notify;
