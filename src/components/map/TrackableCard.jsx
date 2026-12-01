
import React from "react";
import { Search, Check } from "lucide-react";

export default function TrackableRecordCard({
    data = [],
    selectedId = null,
    setSelectedId,
    configs = ["name", "email"],
}) {
    const toggleSelection = (id) => {
        setSelectedId?.((prev) =>
            String(prev) === String(id) ? null : id
        );
    };

    const generateColor = (id) => {
        const value = String(id ?? "default");
        let hash = 0;

        for (let i = 0; i < value.length; i++) {
            hash = value.charCodeAt(i) + ((hash << 5) - hash);
        }

        return `#${(hash & 0xffffff).toString(16).padStart(6, "0")}`;
    };

    return (
        <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto p-0.5">
            {data.length > 0 ? (
                data.map((item, index) => {
                    const isSelected =
                        selectedId != null &&
                        String(selectedId) === String(item.id);

                    return (
                        <div
                            key={item.id ?? index}
                            role="button"
                            tabIndex={0}
                            aria-selected={isSelected}
                            onClick={() => toggleSelection(item.id)}
                            onKeyDown={(e) => {
                                if (
                                    e.key === "Enter" ||
                                    e.key === " "
                                ) {
                                    e.preventDefault();
                                    toggleSelection(item.id);
                                }
                            }}
                            className={`group relative flex cursor-pointer items-center gap-1 rounded border p-1 transition-all duration-200 ${isSelected
                                    ? "border-green-500/40 bg-green-500/5"
                                    : "border-border hover:bg-accent/40"
                                }`}
                        >
                            {item.isActive && (
                                <div className="absolute top-1 right-1 z-10 flex h-2.5 w-2.5 items-center justify-center">
                                    <span className="absolute h-2.5 w-2.5 rounded-full bg-green-500/40 animate-ping" />
                                    <span className="relative h-1.5 w-1.5 rounded-full bg-green-500 ring-1 ring-background" />
                                </div>
                            )}
                            <div
                                className={`flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border ${isSelected
                                        ? "border-green-500/50"
                                        : "border-border"
                                    }`}
                            >
                                {item.image ? (
                                    <img
                                        src={item.image}
                                        alt="Profile"
                                        className="h-full w-full object-cover p-0.5"
                                    />
                                ) : (
                                    <div
                                        style={{
                                            color: generateColor(item.id),
                                        }}
                                        className="flex h-full w-full items-center justify-center text-[10px] font-bold"
                                    >
                                        {(item.name || item.label || "?")
                                            .charAt(0)
                                            .toUpperCase()}
                                    </div>
                                )}
                            </div>

                            {/* Only Configured Fields */}
                            <div className="min-w-0 flex-1">
                                {configs.map((field, configIndex) => {
                                    const value = item?.[field];

                                    if (
                                        value === undefined ||
                                        value === null ||
                                        value === ""
                                    ) {
                                        return null;
                                    }

                                    return (
                                        <p
                                            key={field}
                                            className={
                                                configIndex === 0
                                                    ? "truncate text-[9px] font-semibold text-foreground"
                                                    : "mt-0 line-clamp-2 break-words text-[8px] leading-relaxed text-muted-foreground"
                                            }
                                        >
                                            {value}
                                        </p>
                                    );
                                })}
                            </div>

                            {/* Selection Indicator */}
                            {isSelected && (
                                <div className="flex h-3 w-3 shrink-0 items-center justify-center rounded-full bg-green-500 text-white shadow-sm">
                                    <Check size={8} strokeWidth={3} />
                                </div>
                            )}
                        </div>
                    );
                })
            ) : (
                <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
                    <Search className="mb-3 h-8 w-8 text-muted-foreground/40" />

                    <p className="text-[10px] font-semibold">
                        No records found
                    </p>
                </div>
            )}
        </div>
    );
}
