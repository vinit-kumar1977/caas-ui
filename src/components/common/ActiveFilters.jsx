import { X, FilterX } from "lucide-react";
import { OPERATOR_LABELS, formatFilterValue } from "@/lib/listQuery";

const ActiveFilters = ({ filters = {}, labels = {}, onRemove, onClear }) => {
  const entries = Object.entries(filters);
  if (entries.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-1 mb-1">
      {entries.map(([key, filter]) => {
        const value = formatFilterValue(filter);
        return (
          <span
            key={key}
            className="inline-flex items-center gap-1 rounded border border-primary/30 bg-primary/10 px-1.5 py-0.5 text-[11px] text-primary"
          >
            <span className="font-semibold">{labels[key] || key}</span>
            <span className="opacity-80">{OPERATOR_LABELS[filter.operator] || filter.operator}</span>
            {value && <strong className="max-w-[160px] truncate">{value}</strong>}
            <button
              type="button"
              onClick={() => onRemove?.(key)}
              className="ml-0.5 rounded hover:bg-primary/20"
              aria-label={`Remove ${labels[key] || key} filter`}
            >
              <X size={11} />
            </button>
          </span>
        );
      })}

      <button
        type="button"
        onClick={onClear}
        className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[11px] text-red-500 hover:text-red-600"
      >
        <FilterX size={11} /> Clear filters
      </button>
    </div>
  );
};

export default ActiveFilters;
