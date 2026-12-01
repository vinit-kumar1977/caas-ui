import { FilterX } from "lucide-react";

const ClearFiltersButton = ({ count = 0, onClick }) => {
  if (!count) return null;

  return (
    <button
      type="button"
      onClick={onClick}
      title="Clear all column filters"
      className="inline-flex shrink-0 items-center gap-1 rounded border border-red-200 bg-red-50 px-2 py-0.5 text-[12px] font-medium text-red-600 shadow-sm transition-all hover:bg-red-100"
    >
      <FilterX size={14} />
      <span>Clear</span>
      <span className="rounded-full bg-red-600 px-1.5 text-[9px] leading-4 text-white">{count}</span>
    </button>
  );
};

export default ClearFiltersButton;
