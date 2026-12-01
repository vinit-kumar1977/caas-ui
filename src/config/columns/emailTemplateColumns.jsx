import Readmore from "@/components/common/Readmore";
import React from "react";
import { Edit, Trash2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusCell } from "@/components/common/StatusCell";
import CopyData from "@/components/common/CopyData";

export const DynamicEmailStatus = {
  ACTIVE: "active",
  INACTIVE: "inactive",
};

export const getEmailTemplateColumns = (onAction, { canPerformOnRecord } = {}) => [
  {
    id: "actions",
    header: "Actions",
    enableSorting: false,
    cell: ({ row }) => {
      const canEditRecord = canPerformOnRecord ? canPerformOnRecord('email-templates', 'update', row.original) : true;
      const canDeleteRecord = canPerformOnRecord ? canPerformOnRecord('email-templates', 'delete', row.original) : true;

      return (
        <div className="flex items-center gap-1">
          {canEditRecord ? (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-primary hover:text-primary hover:bg-primary/10 rounded-full"
              onClick={() => onAction("edit", row.original)}
              title="Edit"
            >
              <Edit className="h-4 w-4" />
            </Button>
          ) : (
            <span className="text-[10px] font-medium text-muted-foreground/60 italic px-1 bg-muted/30 rounded py-0.5 ml-1">
              View Only
            </span>
          )}

                    <Button
            size="icon"
                      className="h-6 w-6 bg-blue-600 hover:bg-blue-700 text-white rounded-md"
            onClick={() => onAction("preview", row.original)}
            title="Preview"
          >
                                   <Eye className="h-3.5 w-3.5 text-white" />
          </Button>

          {canDeleteRecord && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10 rounded-full"
              onClick={() => onAction("delete", row.original)}
              title="Delete"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "name",
    header: "Template Name",
    filterFn: true,
    cell: ({ row }) => (
      <CopyData text={row.original.name}>
        <span className="text-muted-foreground font-medium">
          {row.original.name || "-"}
        </span>
      </CopyData>
    ),
  },
  {
    accessorKey: "templateKey",
    header: "Template Key",
    filterFn: true,
    cell: ({ row }) => (
      <CopyData text={row.original.templateKey}>
        <span className="text-muted-foreground font-medium">
          {row.original.templateKey || "-"}
        </span>
      </CopyData>
    ),
  },
  {
    accessorKey: "templateType",
    header: "Type",
    enableSorting: false,
    filterFn: true,
    meta: {
      fieldType: "select",
      filterOptions: [
        { label: "Master", value: "master" },
        { label: "Tenant", value: "tenant" },
      ],
    },
    cell: ({ row }) => {
      const type = row.original.tenantId ? "tenant" : "master";
      const colorClass =
        type === "master"
          ? "bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20"
          : "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20";

      return (
        <Badge
          variant="outline"
          className={`${colorClass} px-2.5 py-0.5 rounded-full font-semibold capitalize`}
        >
          {type}
        </Badge>
      );
    },
  },
  {
    accessorKey: "subject",
    header: "Subject",
    enableSorting: false,
    filterFn: true,
    cell: ({ row }) => (
      <Readmore text={row.original.subject} maxWidth={320} className="text-muted-foreground" />
    ),
  },
  {
    accessorKey: "isDefault",
    header: "Is Default",
    enableSorting: false,
    filterFn: true,
    meta: {
      fieldType: "select",
      filterOptions: [
        { label: "Yes", value: "true" },
        { label: "No", value: "false" },
      ],
    },
    cell: ({ row }) =>
      row.original.isDefault ? (
        <Badge
          variant="outline"
          className="bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20 px-2.5 py-0.5 rounded-full font-semibold"
        >
          Default
        </Badge>
      ) : (
        <span className="text-muted-foreground">-</span>
      ),
  },
  StatusCell(onAction, {
    statusEnum: DynamicEmailStatus,
    useToggle: true,
    canPerformOnRecord,
    moduleName: "email-templates",
  }),
];