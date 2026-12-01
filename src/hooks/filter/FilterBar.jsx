import { Search, FilterX } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState, useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import DateFilter from "./DateFilter";
import Selection from "@/components/common/Selection";
import { useInfiniteOptions } from "../useInfiniteOptions/useInfiniteOptions";



const SmartSelection = ({ cfg, filters, onFilterChange, tenantId }) => {
  const [searchValue, setSearchValue] = useState("");

  const {
    options: fetchedOptions,
    loadMore,
    hasMore,
    isFetchingMore,
  } = useInfiniteOptions(
    cfg.endpoint || "",
    { tenantId, limit: 10, search: searchValue },
    {
      enabled: !!tenantId && !!cfg.endpoint,
      dataKey: cfg.dataKey || "data",
      labelKey: cfg.labelKey || "name",
      valueKey: cfg.valueKey || "id"
    }
  );

  const finalOptions = cfg.endpoint ? fetchedOptions : (cfg.options || []);

  const selectedValue = cfg.isMulti
    ? (filters[cfg.key] ? filters[cfg.key].split(",") : [])
    : (filters[cfg.key] || "ALL");

  return (
    <Selection
      key={cfg.key}
      options={finalOptions}
      selected={selectedValue}
      setSelected={(val) => {
        const finalValue = Array.isArray(val) ? val.join(",") : val;
        onFilterChange(cfg.key, finalValue);
      }}
      placeholder={cfg.placeholder || `Select ${cfg.label}`}
      isMulti={cfg.isMulti}
      mainStyle="min-w-[140px] w-full sm:w-max bg-background"

      onLoadMore={cfg.endpoint ? loadMore : undefined}
      hasMore={cfg.endpoint ? hasMore : undefined}
      isFetchingMore={cfg.endpoint ? isFetchingMore : undefined}
      onSearch={cfg.endpoint ? setSearchValue : undefined}
    />
  );
};


export default function FilterBar({ configs, filters, onFilterChange, onClear, placeholder, inputStyle='' }) {
  const [localSearch, setLocalSearch] = useState(filters.search || "");
  const { id: tenantId } = useSelector((state) => state.workspace.currentWorkspace) || {};

  useEffect(() => {
    const timer = setTimeout(() => {
      if (localSearch.length >= 3 || localSearch.length === 0) {
        if (localSearch !== (filters.search || "")) {
          onFilterChange("search", localSearch);
        }
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [localSearch, onFilterChange, filters.search]);

  return (
    <div className="flex flex-wrap gap-3 my-1 py-1 px-2 items-center bg-muted/20 rounded-lg border border-dashed">
      <div className={`relative w-full ${inputStyle} sm:w-auto`}>
        <Search className="absolute left-2.5 top-2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder={placeholder || "Search..."}
          className="pl-8 w-full sm:w-[250px] border bg-background shadow-none h-[32px]"
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
        />
      </div>

      {/* {configs?.map((cfg) => (
        <SmartSelection 
          key={cfg.key} 
          cfg={cfg} 
          filters={filters} 
          onFilterChange={onFilterChange} 
          tenantId={tenantId}
        />
      ))} */}

      {configs?.map((cfg) => {

        if (cfg.type === "dateRange") {
          return (
            <DateFilter
              key={cfg.key}
              filters={filters}
              onFilterChange={onFilterChange}
            />
          );
        }

        return (
          <SmartSelection
            key={cfg.key}
            cfg={cfg}
            filters={filters}
            onFilterChange={onFilterChange}
            tenantId={tenantId}
          />
        );
      })}

      {Object.keys(filters).length > 0 && (
        <button onClick={() => { setLocalSearch(""); onClear(); }}
          className="text-xs text-red-500 sm:ml-auto flex items-center gap-1 px-2">
          <FilterX className="size-3" /> <span>Clear filters</span>
        </button>
      )}
    </div>
  );
}