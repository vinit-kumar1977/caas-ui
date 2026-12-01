import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import {ChevronDown} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { tenantStatusOptions } from "@/config/formFields/core-module/tenantFormFields";
import StatusBadge from "@/components/common/StatusBadge";
import CopyData from "@/components/common/CopyData";
import ActionColumn from "@/components/common/ActionColumn";
import TimeStampColumn from "@/components/common/TimeStampColumn";

const MoreProductsDropdown = ({ products = [], count }) => {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger
                render={
                    <button
                        type="button"
                        className="outline-none rounded-full"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <Badge
                            variant="outline"
                            className={`
                                text-[10px] font-semibold cursor-pointer
                                transition-all duration-200 flex items-center gap-1
                                select-none px-1 py-0.5
                                ${
                                    isOpen
                                        ? "bg-primary text-primary-foreground border-primary"
                                        : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-800 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700"
                                }
                            `}
                        >
                            +{count} more
                            <ChevronDown
                                size={10}
                                className={`transition-transform duration-200 ${
                                    isOpen ? "rotate-180" : ""
                                }`}
                            />
                        </Badge>
                    </button>
                }
            />

            <PopoverContent
                className="w-52 p-1 shadow-lg shadow-slate-200/50 border-slate-200 rounded bg-white dark:bg-slate-900 dark:border-slate-700 dark:shadow-none"
                align="start"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="max-h-[220px] overflow-y-auto custom-scrollbar flex flex-col gap-0.5">
                    {products.map((product) => (
                        <div
                            key={product.id}
                            className="px-1 py-0 rounded hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1 group transition-all"
                        >
                            <span
                                className="text-[10px] text-slate-600 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white font-medium truncate"
                                title={product.name}
                            >
                                {product.name}
                            </span>
                        </div>
                    ))}
                </div>
            </PopoverContent>
        </Popover>
    );
};

export const tenantColumns = (onAction, { canPerformOnRecord } = {}) => [
    {
        id: "actions",
        header: "Actions",
        enableSorting: false,
        cell: ({ row }) => (
            <ActionColumn
                record={row.original}
                resource="role"
                onAction={onAction}
                canPerformOnRecord={canPerformOnRecord}
                actions={[
                    "detail",
                    "edit",
                    "setting",
                    "password",
                    "delete",
                ]}
            />
        ),
    },
    {
        accessorKey: "name",
        header: "Tenant Name",
        enableSearching: true,
        filterFn: true,
        cell: ({ row }) => {
            return (
                <span className="text-muted-foreground whitespace-nowrap">
                    {row.original.name || "-"}
                </span>
            );
        },
    },
    {
        accessorKey: "email",
        header: "Email",
        enableSearching: true,
        filterFn: true,
        cell: ({ row }) => (
            <CopyData text={row.original.email}>
                <span className="text-muted-foreground">
                    {row.original.email || "-"}
                </span>
            </CopyData>
        ),
    },
    {
        accessorKey: "phone",
        header: "Phone",
        enableSearching: false,
        filterFn: true,
        cell: ({ row }) => (
            <span className="text-muted-foreground">
                {row.original.phone || "-"}
            </span>
        ),
    },
    {
        accessorKey: "products",
        header: "Products",
        enableSorting: false,
        filterFn: true,
        meta: { fieldType: "select",filterKey: "productId",
            filterSource: { endpoint: "products/list", dataKey: "data.products" },
        },
        cell: ({ row }) => {
            const validProducts = row.original.products?.filter(p => p !== null && p !== undefined) || [];
            if (validProducts.length === 0) {
                return <span className="text-muted-foreground">-</span>;
            }
            const displayLimit = 2;
            const displayedProducts = validProducts.slice(0, displayLimit);
            const remainingProducts = validProducts.slice(displayLimit);
            return (
                <div className="flex items-center gap-1 w-auto">
                    {displayedProducts.map((product) => (
                        <div
                            key={product.id}
                            variant="secondary"
                            className="text-[10px] w-auto rounded font-medium bg-blue-50 text-blue-700 border border-blue-100 hover:bg-blue-100 dark:bg-blue-500/10 dark:text-blue-300 dark:border-blue-500/20 dark:hover:bg-blue-500/20 truncate max-w-[130px] px-1 py-0 transition-colors"
                            title={product.name}
                        >
                            {product.name}
                        </div>
                    ))}
                    {remainingProducts.length > 0 && (
                        <MoreProductsDropdown
                            products={remainingProducts}
                            count={remainingProducts.length}
                        />
                    )}
                </div>
            );
        },
    },
    {
        accessorKey: "status",
        header: "Status",
        meta: {
            fieldType: "select",
            filterOptions: tenantStatusOptions,
        },
        enableSearching: false,
        filterFn: true,
        cell: ({ row }) => {
            const status = row.original.status || "inactive";
            const displayStatus = status.charAt(0).toUpperCase() + status.slice(1);
            return (
                <StatusBadge status={displayStatus} />
            )
        },
    },
    ...TimeStampColumn({
        columns: [
            {
                accessorKey: "createdAt",
                header: "Created At",
                filterFn: true,
            },
            {
                accessorKey: "updatedAt",
                header: "Updated At",
                enableSearching: false,
                filterFn: true,
            },
        ],
    }),
];