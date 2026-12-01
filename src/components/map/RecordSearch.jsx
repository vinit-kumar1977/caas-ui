
import React from "react";
import { Search, X, Check } from "lucide-react";
import TrackableRecordCard from "./TrackableCard";

export default function RecordSearch({
  data = [],
  search = "",
  setSearch,
  selectedIds = [],
  setSelectedIds,
  panelWidth = "20%",
}) {
  // Single-user selection
  const toggleSelection = (id) => {
    setSelectedIds((prev) => {
      const currentSelectedId = prev?.[0];

      // Clicking the currently selected user deselects it
      if (String(currentSelectedId) === String(id)) {
        return [];
      }

      // Selecting another user replaces the previous selection
      return [id];
    });
  };

  const filteredData = data.filter((location) => {
    const searchValue = [
      location.name,
      location.label,
      location.phone,
      location.email,
      location.id,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return searchValue.includes(search.toLowerCase());
  });

  const generateColor = () =>
    `#${Math.floor(Math.random() * 16777215)
      .toString(16)
      .padStart(6, "0")}`;

  return (
    <aside
      className="flex min-h-0 min-w-0 max-h-[calc(100vh-50px)] flex-col border me-1 border-border bg-background"
      style={{
        flexBasis: panelWidth,
        width: panelWidth,
        flexShrink: 0,
      }}
    >
      {/* Search Header */}
      <div className="shrink-0 border-b border-border p-0.5">
        <div className="flex h-6 items-center gap-1 rounded border border-border bg-muted/30 px-0.5">
          <Search className="h-3 w-3 shrink-0 text-muted-foreground" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search..."
            aria-label="Search..."
            className="min-w-0 flex-1 bg-transparent text-[10px] outline-none placeholder:text-muted-foreground"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <X size={10} className="text-red-500" />
            </button>
          )}
        </div>
      </div>

      {/* Records List */}
      <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto p-0.5">
        {/* {filteredData.length > 0 ? (
          filteredData.map((location) => {
            const isSelected = selectedIds.some(
              (id) => String(id) === String(location.id)
            );
            
            return (
              <div
                key={location.id}
                role="button"
                tabIndex={0}
                aria-selected={isSelected}
                onClick={() => toggleSelection(location.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggleSelection(location.id);
                  }
                }}
                className={`group relative flex cursor-pointer items-center gap-1 rounded border p-1 transition-all duration-200 ${isSelected
                    ? "border-green-500/40 bg-green-500/5"
                    : "border-border hover:bg-accent/40"
                  }`}
              >
                {location.isActive && (
                  <div className="absolute top-1 right-1 z-10 flex h-2.5 w-2.5 items-center justify-center">
                    <span className="absolute h-2.5 w-2.5 rounded-full bg-green-500/40 animate-ping" />
                    <span className="relative h-1.5 w-1.5 rounded-full bg-green-500 ring-1 ring-background" />
                  </div>
                )}
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border transition-colors ${isSelected
                      ? "border-green-500/50"
                      : "border-border"
                    }`}
                >
                  {location.image ? (
                    <img
                      src={location.image}
                      alt={location.name || "Profile"}
                      className="h-full w-full object-cover p-0.5"
                    />
                  ) : (
                    <div style={{color:generateColor()}} className="flex h-full w-full items-center justify-center text-[10px] font-bold">
                      {(location.name || "?").charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-[9px] font-semibold text-foreground">
                    {location.name || location.label || "Unknown user"}
                  </p>

                  <p className="mt-0 line-clamp-2 break-words text-[8px] leading-relaxed text-muted-foreground">
                    {location.phone || location.email || location.id}
                  </p>
                </div>

                {isSelected && (
                  <div className="flex h-3 w-3 shrink-0 items-center justify-center rounded-full bg-green-500 text-white shadow-sm">
                    <Check size={8} strokeWidth={3} />
                  </div>
                )}
              </div>
            );
          }
        )
        ) : (
          <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
            <Search className="mb-3 h-8 w-8 text-muted-foreground/40" />

            <p className="text-[10px] font-semibold">
              No records found
            </p>
          </div>
        )} */}
        <TrackableRecordCard data={filteredData}/>
      </div>
    </aside>
  );
}
