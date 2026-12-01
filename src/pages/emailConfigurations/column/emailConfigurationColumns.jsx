import React from "react";
import { Edit, Trash2, Box, Zap, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusCell } from "@/components/common/StatusCell";
import { Badge } from "@/components/ui/badge";
import { describeRecipients, describeTrigger } from "../emailConfigurationPayload";
import { ALL_MODULES, eventOptions } from "../constants";

const getEventStyles = (event) => {
  switch (event?.toLowerCase()) {
    case "create":
      return "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20";
    case "update":
      return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20";
    case "delete":
      return "bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20";
    case "field_change":
      return "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/10 dark:text-violet-400 dark:border-violet-500/20";
    default:
      return "bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20";
  }
};

export const getEmailConfigurationColumns = (onAction, { canPerformOnRecord }) => [
  {
    id: "actions",
    header: "Actions",
    enableSorting: false,
    cell: ({ row }) => {
      const canEditRecord = canPerformOnRecord ? canPerformOnRecord('email-configurations', 'update', row.original) : true;
      const canDeleteRecord = canPerformOnRecord ? canPerformOnRecord('email-configurations', 'delete', row.original) : true;

      return (
        <div className="flex items-center gap-1.5">
          {canEditRecord ? (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-colors rounded-md"
              onClick={() => onAction("edit", row.original)}
              title="Edit Configuration"
            >
              <Edit className="h-4 w-4" />
            </Button>
          ) : (
            <span className="text-[10px] font-medium text-muted-foreground/60 italic px-1 bg-muted/30 rounded py-0.5 ml-1">
              View Only
            </span>
          )}

          {canDeleteRecord && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors rounded-md"
              onClick={() => onAction("delete", row.original)}
              title="Delete Configuration"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "entityType",
    header: "Applies To",
    enableSearching: true,
    filterFn: true,
    cell: ({ row }) => (
      <span className="text-sm font-medium capitalize text-slate-700 dark:text-slate-300">
        {row.original.moduleType?.toLowerCase() === "dynamic" ? (row.original.entityType || "record") : "-"}
      </span>
    ),
  },
  {
    accessorKey: "moduleType",
    header: "Module Type",
    enableSearching: true,
    filterFn: true,
    cell: ({ row }) => {
      const type = row.original.moduleType?.toLowerCase();
      const isDynamic = type === "dynamic";
      return (
        <div className="flex items-center gap-2">
          {isDynamic ? (
            <Zap className="h-4 w-4 text-indigo-500" />
          ) : (
            <Box className="h-4 w-4 text-slate-400" />
          )}
          <span className={`text-sm font-medium ${isDynamic ? 'text-indigo-700 dark:text-indigo-400' : 'text-slate-700 dark:text-slate-300'} capitalize`}>
            {type}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "moduleId",
    header: "Module",
    enableSearching: true,
    filterFn: true,
    cell: ({ row }) => {
      const { moduleType, moduleId, moduleDetails } = row.original;
      const isDynamic = moduleType?.toLowerCase() === "dynamic";
      
      const displayValue = moduleId === ALL_MODULES ? "All modules" : isDynamic && moduleDetails?.name ? moduleDetails.name : moduleId;

      return (
        <code className="rounded-md bg-muted/80 px-2 py-1 text-[13px] font-mono text-slate-700 dark:text-slate-300 border border-border/50">
          {displayValue}
        </code>
      );
    },
  },
  {
    accessorKey: "formType",
    header: "Form Type",
    filterFn: true,
    meta: {
      fieldType: "select",
      filterOptions: [
        { label: "Static", value: "static" },
        { label: "Dynamic", value: "dynamic" },
      ],
    },
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground font-medium capitalize">
        {row.original.formType || "-"}
      </span>
    ),
  },
  {
    accessorKey: "formId",
    header: "Form",
    enableSearching: true,
    filterFn: true,
    cell: ({ row }) => {
      const { formType, formId, formDetails } = row.original;
      const isDynamic = formType?.toLowerCase() === "dynamic";
      
      const displayValue = isDynamic && formDetails?.name ? formDetails.name : formId;

      return displayValue ? (
        <code className="rounded-md bg-muted/80 px-2 py-1 text-[13px] font-mono text-slate-700 dark:text-slate-300 border border-border/50">
          {displayValue}
        </code>
      ) : (
        <span className="text-muted-foreground italic text-sm">N/A</span>
      );
    },
  },
  {
    accessorKey: "event",
    header: "Event",
    filterFn: true,
    meta: { fieldType: "select", filterOptions: eventOptions },
    cell: ({ row }) => (
      <Badge
        variant="outline"
        className={`${getEventStyles(row.original.event)} px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider shadow-sm`}
      >
        {String(row.original.event || "").replace(/_/g, " ")}
      </Badge>
    ),
  },
  {
    id: "trigger",
    header: "Trigger",
    enableSorting: false,
    enableSearching: true,
    filterFn: true,
    cell: ({ row }) => {
      const text = describeTrigger(row.original);
      return text ? (
        <span className="text-sm text-foreground">{text}</span>
      ) : (
        <span className="text-muted-foreground italic text-sm">Any</span>
      );
    },
  },
  {

    accessorKey: "recipients",
    id: "recipients",
    header: "Recipients",
    enableSorting: false,
    enableSearching: true,
    filterFn: true,
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">{describeRecipients(row.original.recipients)}</span>
    ),
  },
  {
    accessorKey: "templateKey",
    header: "Template Key",
    enableSearching: true,
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <Settings2 className="h-3.5 w-3.5 text-muted-foreground" />
        <span className="text-sm font-medium text-foreground">
          {row.original.templateKey}
        </span>
      </div>
    ),
  },
  StatusCell(onAction, {
    accessorKey: "isActive",
    header: "Status",
    useToggle: true,
    activeValue: true,
    inactiveValue: false,
    canPerformOnRecord,
    moduleName: "email-configurations",
  }),
];