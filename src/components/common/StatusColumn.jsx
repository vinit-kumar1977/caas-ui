import React from "react";
import { Badge } from "@/components/ui/badge";
import { StatusToggle } from "./StatusToggle";

export const getStatusColumn = (onAction, options = {}) => ({
    id: options.id || "status",
    accessorKey: options.accessorKey || "status",
    header: options.header || "Status",
    enableSearching: false,
    filterFn: options.filterable ?? true,
    cell: ({ row }) => {
        const status = row.original.status;
        if (options.toggleable && !options.toggleable(row.original)) {
            const text = String(status || "-");
            return (
                <Badge
                    variant="outline"
                    className="bg-amber-50 text-amber-700 border-amber-200 px-2.5 py-0.5 rounded-full font-semibold"
                >
                    {text.charAt(0).toUpperCase() + text.slice(1).toLowerCase()}
                </Badge>
            );
        }
        const recordId = row.original.id;

        return (
            <StatusToggle
                status={status}
                activeValue={options.activeValue}
                inactiveValue={options.inactiveValue}
                disabled={options.disabled?.(row.original)}
                showLabel={options.showLabel}
                toggleKey={recordId !== undefined && recordId !== null ? `${options.id || "status"}:${recordId}` : undefined}
                onToggle={(nextStatus) => onAction("status", row.original, nextStatus)}
            />
        );
    },
});