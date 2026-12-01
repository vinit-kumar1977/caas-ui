import { Search, X, ChevronDown, Check, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { useInfiniteOptions } from "@/hooks/useInfiniteOptions/useInfiniteOptions";

function useOutsideClick(ref, callback) {
  useEffect(() => {
    function handleClickOutside(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        callback();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [ref, callback]);
}

const FilterPill = ({ cfg, filters, onFilterChange, tenantId }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const dropdownRef = useRef(null);

  useOutsideClick(dropdownRef, () => setIsOpen(false));

  const {
    options: fetchedOptions,
    loadMore,
    hasMore,
    isFetchingMore,
  } = useInfiniteOptions(
    cfg.endpoint || "",
    { tenantId, limit: 10, search: searchValue },
    {
      enabled: !!tenantId && !!cfg.endpoint && isOpen,
      dataKey: cfg.dataKey || "data",
      labelKey: cfg.labelKey || "name",
      valueKey: cfg.valueKey || "id",
    }
  );

  const options = cfg.endpoint ? fetchedOptions : cfg.options || [];
  const isActive = !!filters[cfg.key] && filters[cfg.key] !== "ALL";

  const selectedValues = isActive
    ? cfg.isMulti
      ? filters[cfg.key].split(",")
      : [filters[cfg.key]]
    : [];

  let displayValue = "";
  if (isActive) {
    if (selectedValues.length === 1) {
      const selectedOpt = options.find(
        (o) => String(o[cfg.valueKey || "id"]) === String(selectedValues[0])
      );
      displayValue = selectedOpt ? selectedOpt[cfg.labelKey || "name"] : selectedValues[0];
    } else if (selectedValues.length > 1) {
      displayValue = `${selectedValues.length} selected`;
    }
  }

  const handleSelect = (val) => {
    if (cfg.isMulti) {
      let newVals = [...selectedValues];
      if (newVals.includes(String(val))) {
        newVals = newVals.filter((v) => v !== String(val));
      } else {
        newVals.push(String(val));
      }
      onFilterChange(cfg.key, newVals.length > 0 ? newVals.join(",") : "");
    } else {
      onFilterChange(cfg.key, String(val) === selectedValues[0] ? "" : String(val));
      setIsOpen(false);
    }
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onFilterChange(cfg.key, "");
  };

  const dropdownMenu = (
    <div className="absolute top-full left-0 mt-1 w-full min-w-[200px] bg-white border border-slate-200 shadow-xl rounded-xl z-[60] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-100">
      {cfg.endpoint && (
        <div className="p-2 border-b border-slate-100 bg-slate-50/50">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <Input
              placeholder="Search..."
              className="h-8 pl-8 text-[13px] shadow-none border-slate-200 bg-white focus-visible:ring-1 focus-visible:ring-indigo-500 rounded-lg"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
            />
          </div>
        </div>
      )}

      <div className="max-h-52 overflow-y-auto p-1.5 flex flex-col gap-0.5 bg-white">
        {options.length === 0 ? (
          <div className="text-[13px] text-slate-400 text-center py-6 font-medium">No options found</div>
        ) : (
          options.map((opt) => {
            const val = String(opt[cfg.valueKey || "id"]);
            const isSelected = selectedValues.includes(val);
            return (
              <label
                key={val}
                onClick={() => handleSelect(val)}
                className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg cursor-pointer transition-all ${
                  isSelected ? "bg-slate-100/70" : "hover:bg-slate-50"
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-[4px] border flex items-center justify-center transition-all ${
                    isSelected
                      ? "bg-slate-800 border-slate-800 text-white shadow-sm"
                      : "border-slate-300 bg-white"
                  }`}
                >
                  {isSelected && <Check size={12} strokeWidth={3} />}
                </div>
                <span
                  className={`text-[13px] flex-1 truncate ${
                    isSelected ? "text-slate-900 font-semibold" : "text-slate-600 font-medium"
                  }`}
                >
                  {opt[cfg.labelKey || "name"]}
                </span>
              </label>
            );
          })
        )}
        {cfg.endpoint && hasMore && (
          <button
            onClick={loadMore}
            className="text-xs text-indigo-600 py-2 hover:bg-slate-50 rounded-md text-center font-medium transition-colors"
          >
            {isFetchingMore ? "Loading..." : "Load more"}
          </button>
        )}
      </div>

      {cfg.isMulti && (
        <div className="p-2 border-t border-slate-100 bg-slate-50">
          <button
            onClick={() => setIsOpen(false)}
            className="w-full bg-slate-900 hover:bg-black text-white py-1.5 rounded-lg text-[13px] font-semibold transition-all shadow-sm"
          >
            Apply
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex items-center gap-2 group w-full">
      <div className="h-[34px] bg-slate-100/70 border border-slate-200/60 rounded-md px-3 flex items-center text-[13px] font-medium text-slate-700 w-1/4 shrink-0">
        {cfg.label}
      </div>
      
      <div className="relative flex-1 h-[34px]" ref={dropdownRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`h-full w-full bg-slate-100/70 border hover:border-slate-300 rounded-md px-3 flex items-center justify-between text-[13px] font-medium transition-all ${
            isOpen ? "border-slate-300 bg-white shadow-sm" : "border-slate-200/60"
          } ${isActive ? "text-slate-900" : "text-slate-400"}`}
        >
          <span className="truncate pr-2">{displayValue || "Select..."}</span>
          <ChevronDown size={14} className={`shrink-0 transition-transform ${isOpen ? "rotate-180 text-slate-600" : "text-slate-400"}`} />
        </button>
        
        {isOpen && dropdownMenu}
      </div>

      <button
        onClick={handleClear}
        className={`p-1 transition-opacity ${isActive ? "opacity-100 text-slate-400 hover:text-rose-500" : "opacity-0 cursor-default"}`}
      >
        <X size={14} strokeWidth={2.5} />
      </button>
    </div>
  );
};

export default function FilterBar({ configs, filters, onFilterChange, onClear, placeholder }) {
  const { id: tenantId } = useSelector((state) => state.workspace?.currentWorkspace || {});
  
  const [localSearch, setLocalSearch] = useState(filters.search || "");

  useEffect(() => {
    const timer = setTimeout(() => {
      if (localSearch !== (filters.search || "")) {
        onFilterChange("search", localSearch);
      }
    }, 500); 
    return () => clearTimeout(timer);
  }, [localSearch, onFilterChange, filters.search]);

  return (
    // YAHAN CHANGE HUA HAI - 'absolute', 'z-50', aur 'top-full' add kiya gaya hai
    <div className="absolute right-0 top-full mt-2 bg-white border border-slate-200 shadow-2xl rounded-xl p-3 w-[520px] max-w-[90vw] z-50 flex flex-col gap-2.5 animate-in fade-in slide-in-from-top-2 duration-200">
      
      <div className="flex items-center gap-2 group w-full">
        <div className="h-[34px] bg-slate-100/70 border border-slate-200/60 rounded-md px-3 flex items-center text-[13px] font-medium text-slate-700 w-1/4 shrink-0">
          Search
        </div>
        <div className="relative flex-1 h-[34px]">
          <Input
            placeholder={placeholder || "Type here..."}
            className="h-full w-full bg-slate-100/70 border-slate-200/60 hover:border-slate-300 focus-visible:ring-1 focus-visible:ring-slate-400 focus-visible:bg-white rounded-md text-[13px] font-medium shadow-none transition-all px-3"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
          />
        </div>
        <button
          onClick={() => {
            setLocalSearch("");
            onFilterChange("search", "");
          }}
          className={`p-1 transition-opacity ${localSearch ? "opacity-100 text-slate-400 hover:text-rose-500" : "opacity-0 cursor-default"}`}
        >
          <X size={14} strokeWidth={2.5} />
        </button>
      </div>

      {configs?.map((cfg) => {
        if (cfg.type === "dateRange") {
          return (
            <div key={cfg.key} className="text-[13px] text-slate-500 px-2 py-1">
              Date range filter not implemented yet.
            </div>
          );
        }
        return (
          <FilterPill
            key={cfg.key}
            cfg={cfg}
            filters={filters}
            onFilterChange={onFilterChange}
            tenantId={tenantId}
          />
        );
      })}

      <div className="flex items-center justify-between pt-2 mt-1">
        <button className="text-[13px] text-primary hover:text-slate-800 font-medium flex items-center gap-1.5 transition-colors">
          <Plus size={14} /> Add a Filter
        </button>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setLocalSearch("");
              onClear();
            }}
            className="text-[13px] text-primary hover:text-slate-800 font-medium px-3 py-1.5 transition-colors"
          >
            Clear Filters
          </button>
          <button className="text-[13px] bg-primary hover:bg-black text-white font-medium px-4 py-1.5 rounded-lg shadow-sm transition-all">
            Apply Filters
          </button>
        </div>
      </div>
      
    </div>
  );
}
