import React from "react";
import { LoaderCircle } from "lucide-react";

const Loader = ({
  message = "Loading...",
  subtitle = "Please wait while we prepare everything",
  fullScreen = true,
  size = "md",
}) => {
  const sizes = {
    sm: {
      ring: "h-12 w-12",
      icon: "h-6 w-6",
      title: "text-sm",
    },
    md: {
      ring: "h-16 w-16 sm:h-[72px] sm:w-[72px]",
      icon: "h-8 w-8 sm:h-9 sm:w-9",
      title: "text-base sm:text-lg",
    },
    lg: {
      ring: "h-20 w-20 sm:h-24 sm:w-24",
      icon: "h-10 w-10 sm:h-12 sm:w-12",
      title: "text-lg sm:text-xl",
    },
  };

  const currentSize = sizes[size] || sizes.md;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`
        flex items-center justify-center
        box-border w-full
        ${fullScreen
          ? "fixed inset-0 z-[9999] min-h-[100dvh] min-h-screen overflow-y-auto bg-white/90 px-4 py-6 backdrop-blur-md"
          : "min-h-[240px] px-4 py-8"}
      `}
    >
      <div className="flex w-full max-w-md flex-col items-center justify-center text-center">
        {/* Animated spinner */}
        <div className="relative flex shrink-0 items-center justify-center">
          <div className="absolute h-24 w-24 rounded-full bg-indigo-400/20 blur-2xl animate-pulse sm:h-32 sm:w-32" />

          <div
            className={`
              absolute animate-spin rounded-full
              bg-gradient-to-tr from-indigo-600 via-violet-500 to-cyan-400
              ${currentSize.ring}
            `}
          >
            <div className="absolute inset-[3px] rounded-full bg-white" />
          </div>

          <div
            className={`
              relative z-10 flex items-center justify-center
              rounded-full bg-white
              ${currentSize.ring}
            `}
          >
            <LoaderCircle
              className={`${currentSize.icon} animate-spin text-indigo-600`}
              strokeWidth={2.5}
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Loading message */}
        <div className="mt-6 w-full break-words">
          <h2
            className={`${currentSize.title} font-semibold tracking-wide text-slate-800`}
          >
            {message}
          </h2>

          {subtitle && (
            <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-slate-500 sm:text-sm">
              {subtitle}
            </p>
          )}
        </div>

        {/* Animated dots */}
        <div
          className="mt-4 flex items-center justify-center gap-1.5"
          aria-hidden="true"
        >
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-600 [animation-delay:-0.3s]" />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-500 [animation-delay:-0.15s]" />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-500" />
        </div>
      </div>

      <span className="sr-only">{message}</span>
    </div>
  );
};

export default Loader;
