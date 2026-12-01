import React from "react";
import Selection from "./Selection";
import { Badge } from "../ui/badge";
import { cn } from "@/lib/utils";

export const UserStatus = {
  ACTIVE: "active",
  INACTIVE: "inactive",
  BLOCKED: "blocked",
  DRAFT: "draft",
  // REJECTED: "rejected",
};

const formatStatusLabel = (val = "") =>
  String(val)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

export const StatusCell = (
  onAction,
  {
    accessorKey = "status",
    header = "Status",
    statusEnum = null,
    useToggle,
    activeValue = "active",
    inactiveValue = "inactive",
    draftValue = "draft",
    actionType = "status",
    canPerformOnRecord,
    moduleName = "user",
  } = {}
) => {
  const getSelectableOptions = () => {
    if (!statusEnum) {
      return [
        { label: formatStatusLabel(activeValue), value: activeValue },
        { label: formatStatusLabel(inactiveValue), value: inactiveValue },
      ];
    }

    const rawList = Array.isArray(statusEnum)
      ? statusEnum
      : Object.values(statusEnum);

    return rawList
      .map((item) =>
        typeof item === "object" && item !== null
          ? { label: item.label || formatStatusLabel(item.value), value: item.value }
          : { label: formatStatusLabel(item), value: item }
      )
      .filter((opt) => opt.value !== draftValue);
  };

  const statusOptions = getSelectableOptions();
  const filterOptions = (() => {
    const rawList = statusEnum
      ? (Array.isArray(statusEnum) ? statusEnum : Object.values(statusEnum))
      : [activeValue, inactiveValue];
    return rawList.map((item) =>
      typeof item === "object" && item !== null
        ? { label: item.label || formatStatusLabel(item.value), value: item.value }
        : { label: formatStatusLabel(item), value: item }
    );
  })();

  const shouldShowToggle =
    typeof useToggle === "boolean" ? useToggle : statusOptions.length <= 2;

  return {
    accessorKey,
    header,
    enableSorting: false,
    enableSearching: false,
    filterFn: true,
    meta: { fieldType: "select", filterOptions },
    cell: ({ row }) => {
      const currentStatus = row.original?.[accessorKey] || inactiveValue;
      const canUpdate = canPerformOnRecord
        ? canPerformOnRecord(moduleName, "update", row.original)
        : true;

      if (String(currentStatus).toLowerCase() === String(draftValue).toLowerCase()) {
        return (
          <Badge
            variant="outline"
            className="bg-amber-500/10 text-amber-600 border-amber-500/30 font-medium text-xs px-2.5 py-0.5 capitalize rounded-xl"
          >
            {formatStatusLabel(draftValue)}
          </Badge>
        );
      }

      if (shouldShowToggle) {
        const isChecked = String(currentStatus).toLowerCase() === String(activeValue).toLowerCase();
        
        const handleToggle = () => {
          if (!canUpdate) return;
          const nextStatus = isChecked ? inactiveValue : activeValue;
          onAction?.(actionType, row.original, nextStatus);
        };

        return (
          <div className="flex items-center gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={isChecked}
              disabled={!canUpdate}
              onClick={handleToggle}
              className={cn(
                "relative inline-flex h-[18px] w-8 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
                isChecked ? "bg-primary" : "bg-slate-200",
                !canUpdate && "opacity-50 cursor-not-allowed"
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "pointer-events-none inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out",
                  isChecked ? "translate-x-[14px]" : "translate-x-0"
                )}
              />
            </button>
            
            {/* <span
              className={cn(
                "text-xs font-medium capitalize",
                isChecked ? "text-emerald-600" : "text-muted-foreground"
              )}
            >
              {formatStatusLabel(currentStatus)}
            </span> */}
          </div>
        );
      }

      return (
        <div className="w-36">
          <Selection
            options={statusOptions}
            selected={currentStatus}
            disabled={!canUpdate}
            readOnly={!canUpdate}
            placeholder="Select Status"
            cateText={14}
            setSelected={(newStatus) => {
              if (!newStatus || newStatus === currentStatus) return;
              onAction?.(actionType, row.original, newStatus);
            }}
          />
        </div>
      );
    },
  };
};