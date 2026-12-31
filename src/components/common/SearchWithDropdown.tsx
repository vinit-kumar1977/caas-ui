import { Check, ChevronDown, Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

// Field picker for forms with many searchable fields: click to open, type to narrow the
// list, click (or press Enter) to pick. The native <select> is kept for the static pages.
const SearchFieldMenu = ({ fields, value, onSelect }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const current = fields.find((item) => item.name === value) || fields[0];

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return fields;
    return fields.filter((item) => String(item.label ?? item.name).toLowerCase().includes(needle));
  }, [fields, query]);

  const pick = (name) => {
    onSelect(name);
    setOpen(false);
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQuery("");
      }}
    >
      <PopoverTrigger
        type="button"
        title="Choose the field to search"
        aria-label="Choose the field to search"
        className="flex h-full max-w-[110px] shrink-0 items-center gap-0.5 border-r border-gray-300 bg-gray-50 px-1 text-[10px] font-semibold text-gray-700 outline-none"
      >
        <span className="truncate">{current?.label}</span>
        <ChevronDown size={10} className="shrink-0 text-gray-500" />
      </PopoverTrigger>

      <PopoverContent align="start" sideOffset={3} className="w-56 gap-1 p-1">
        <div className="relative">
          <Search
            size={12}
            className="pointer-events-none absolute left-1.5 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && filtered[0]) {
                e.preventDefault();
                pick(filtered[0].name);
              }
            }}
            placeholder="Find a field..."
            className="h-6 w-full rounded border bg-background pl-6 pr-2 text-[12px] outline-none focus:border-primary"
          />
        </div>

        <ul role="listbox" className="max-h-48 overflow-y-auto">
          {filtered.length === 0 ? (
            <li className="px-2 py-2 text-[11px] text-muted-foreground">No matching field</li>
          ) : (
            filtered.map((item) => {
              const selected = item.name === current?.name;
              return (
                <li key={item.name}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => pick(item.name)}
                    className={`flex w-full items-center justify-between gap-2 rounded px-2 py-1 text-left text-[12px] hover:bg-accent ${
                      selected ? "font-semibold text-primary" : ""
                    }`}
                  >
                    <span className="truncate">{item.label}</span>
                    {selected && <Check size={12} className="shrink-0" />}
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </PopoverContent>
    </Popover>
  );
};

const SearchWithDropdown = ({
  setSearching,
  searching,
  searchableField = [],
  debounceDelay = 500,
  searchableMenu = false,
  maxLength,
}) => {
  const [searchValue, setSearchValue] = useState(searching?.searchValue || "");

  const activeFieldName = searching?.searchField || searchableField?.[0]?.name || "";
  const displaySelectableSearch =
    (searchableField.find((item) => item.name === activeFieldName) || searchableField?.[0])?.label || "";

  const selectSearchField = (searchField) => {
    setSearching((prev) => ({
      ...prev,
      searchField,
      searchValue: "",
    }));

    setSearchValue("");
  };

  const handleSearchingFieldChange = (e) => selectSearchField(e.target.value);

  const handleSearch = (e) => {
    setSearchValue(e.target.value);
  };

  // Debounce API search value
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearching((prev) => ({
        ...prev,
        searchValue,
      }));
    }, debounceDelay);

    return () => {
      clearTimeout(timer);
    };
  }, [searchValue, debounceDelay, setSearching]);

  // Clear search
  const handleClearSearch = () => {
    setSearchValue("");

    setSearching((prev) => ({
      ...prev,
      searchValue: "",
    }));
  };

  return (
    <div className="flex w-70 shrink-0 items-center">
      <div className="flex h-6 w-70 max-w-sm overflow-hidden rounded border border-gray-300 bg-white">
        {/* Search Field */}
        {searchableMenu ? (
          <SearchFieldMenu
            fields={searchableField}
            value={activeFieldName}
            onSelect={selectSearchField}
          />
        ) : (
          <select
            value={activeFieldName}
            onChange={handleSearchingFieldChange}
            className="h-full shrink-0 border-r border-gray-300 bg-gray-50 px-0.5 text-[10px] font-semibold text-gray-700 outline-none focus:outline-none focus:ring-0"
          >
            {searchableField?.map((item, index) => (
              <option key={index} value={item?.name}>
                {item?.label}
              </option>
            ))}
          </select>
        )}

        {/* Search Input */}
        <div className="relative flex min-w-0 flex-1 items-center">
          <Search
            className="pointer-events-none absolute left-1 top-1/2 -translate-y-1/2 text-slate-400"
            size={12}
          />

          <input
            type="text"
            placeholder={
              displaySelectableSearch
                ? `Search by ${displaySelectableSearch}...`
                : "Search..."
            }
            value={searchValue}
            onChange={handleSearch}
            maxLength={maxLength}
            className="h-full w-full border-0 bg-transparent pl-5 pr-6 text-[11px] leading-none text-slate-800 placeholder:text-slate-400 outline-none focus:border-0 focus:outline-none focus:ring-0"
          />

          {searchValue && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <X size={12} className="text-red-500" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchWithDropdown;