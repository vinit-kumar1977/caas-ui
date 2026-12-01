import React from "react";

export const ProjectProgressBar = ({ value }) => {
  const safeValue = Math.min(Math.max(value ?? 0, 0), 100);

  const getProgressColor = (val) => {
    if (val === 0) return "bg-slate-200 dark:bg-slate-700";
    if (val <= 25) return "bg-rose-500";     
    if (val <= 50) return "bg-orange-500";
    if (val <= 75) return "bg-amber-500";    
    if (val <= 95) return "bg-blue-500";     
    return "bg-emerald-500";                 
  };

  const getTextColor = (val) => {
    if (val === 0) return "text-muted-foreground/50";
    if (val === 100) return "text-emerald-600 dark:text-emerald-400 font-bold";
    return "text-muted-foreground font-medium";
  };

  return (
  <div className="flex items-center min-w-[120px]">
    <div className="relative flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner">
      <div
        title={`${safeValue}%`}
        className={`absolute inset-y-0 left-0 rounded-full transition-all duration-700 ease-out ${getProgressColor(safeValue)}`}
        style={{ width: `${safeValue}%` }}
      />

      <span
        className={`absolute inset-0 flex items-center justify-center text-[7px] font-semibold ${
            "text-slate-700 dark:text-slate-200"
        }`}
      >
        {safeValue}%
      </span>
    </div>
  </div>
);
};