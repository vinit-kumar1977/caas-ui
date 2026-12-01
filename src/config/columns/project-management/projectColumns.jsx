import Readmore from "@/components/common/Readmore";
import React from "react";
import { formatDisplayDate } from "@/lib/date";
import { ProjectProgressBar } from "@/components/common/ProjectProgressBar";
import CopyData from "@/components/common/CopyData";
import ActionColumn from "@/components/common/ActionColumn";
import StatusBadge from "@/components/common/StatusBadge";
import { projectPriorityOptions, projectStatusOptions } from "@/config/formFields/project-management/projectFormFields";
const PRIORITY_LABELS = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};

const PRIORITY_COLORS = {
  low: "bg-slate-100 text-slate-600 border-slate-200",
  medium: "bg-blue-100 text-blue-700 border-blue-200",
  high: "bg-amber-100 text-amber-700 border-amber-200",
  urgent: "bg-red-100 text-red-700 border-red-200",
};

const STATUS_LABELS = {
  not_started: "Not Started",
  in_progress: "In Progress",
  on_hold: "On Hold",
  completed: "Completed",
  cancelled: "Cancelled",
};

const STATUS_COLORS = {
  not_started: "bg-slate-100 text-slate-600 border-slate-200",
  in_progress: "bg-blue-100 text-blue-700 border-blue-200",
  on_hold: "bg-amber-100 text-amber-700 border-amber-200",
  completed: "bg-emerald-100 text-emerald-700 border-emerald-200",
  cancelled: "bg-red-100 text-red-700 border-red-200",
};

export const projectColumns = (
  onAction,
  { canPerformOnRecord } = {}
) => [
    // {
    //   id: "actions",
    //   header: "Actions",
    //   enableSorting: false,
    //   cell: ({ row }) => {
    //     const canReadRecord = canPerformOnRecord ? canPerformOnRecord('project', 'read', row.original) : true;
    //     const canEditRecord = canPerformOnRecord ? canPerformOnRecord('project', 'update', row.original) : true;
    //     const canDeleteRecord = canPerformOnRecord ? canPerformOnRecord('project', 'delete', row.original) : true;

    //     return (
    //       <div className="flex items-center gap-1">
    //         {canReadRecord && (
    //           <Link
    //             to={PROJECT_DETAIL(row.original.id)}
    //             title="Detail"
    //             className={buttonVariants({
    //               variant: "ghost",
    //               size: "icon",
    //               className: "h-8 w-8 text-primary hover:text-primary hover:bg-primary/10 rounded-full",
    //             })}
    //           >
    //             <Eye className="h-4 w-4" />
    //           </Link>
    //         )}

    //         {canEditRecord ? (
    //           <Button
    //             variant="ghost"
    //             size="icon"
    //             className="h-8 w-8 text-primary hover:text-primary hover:bg-primary/10 rounded-full"
    //             onClick={() => onAction("edit", row.original)}
    //             title="Edit"
    //           >
    //             <Edit className="h-4 w-4" />
    //           </Button>
    //         ) : (
    //           <span className="text-[10px] font-medium text-muted-foreground/60 italic px-1 bg-muted/30 rounded py-0.5 ml-1">
    //             View Only
    //           </span>
    //         )}

    //         {canDeleteRecord && (
    //           <Button
    //             variant="ghost"
    //             size="icon"
    //             className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10 rounded-full"
    //             onClick={() => onAction("delete", row.original)}
    //             title="Delete"
    //           >
    //             <Trash2 className="h-4 w-4" />
    //           </Button>
    //         )}
    //       </div>
    //     );
    //   },
    // },
    {
      id: "actions",
      header: "Actions",
      enableSorting: false,
      cell: ({ row }) => (
        <ActionColumn
          record={row.original}
          resource="project"
          onAction={onAction}
          canPerformOnRecord={canPerformOnRecord}
          actions={[
            "detail",
            "edit",
            "delete",
          ]}
        />
      ),
    },
    {
      accessorKey: "key",
      header: "Key",
      filterFn: true,
      cell: ({ row }) => (
        <CopyData text={row.original.key}>
          <span className="text-muted-foreground whitespace-nowrap">
            {row.original.key || "-"}
          </span>
        </CopyData>
      ),
    },
    {
      accessorKey: "name",
      header: "Project Name",
      filterFn: true,
      cell: ({ row }) => (
        <CopyData text={row.original.name}>
          <span className="text-muted-foreground whitespace-nowrap">
            {row.original.name || "-"}
          </span>
        </CopyData>
      ),
    },
    {
      accessorKey: "companyId",
      enableSorting: false,
      enableSearching: false,
      filterFn: true,
      meta: {
        fieldType: "select",
        filterKey: "companyId",
        filterSource: { endpoint: "companies/list", dataKey: "data.companies" },
      },
      header: "Company",
      cell: ({ row }) => (
        <CopyData text={row.original.company?.name}>
          <span className="text-muted-foreground whitespace-nowrap">
            {row.original.company?.name || "-"}
          </span>
        </CopyData>
      ),
    },
    {
      accessorKey: "ownerId",
      enableSorting: false,
      enableSearching: false,
      filterFn: true,
      meta: {
        fieldType: "select",
        filterKey: "ownerId",
        filterSource: { endpoint: "users/list", dataKey: "data.users" },
      },
      header: "Owner",
      cell: ({ row }) => (
        <span className="text-muted-foreground whitespace-nowrap">
          {row.original.owner?.name || "-"}
        </span>
      ),
    },
    {
      accessorKey: "priority",
      header: "Priority",
      filterFn: true,
      meta: {
        fieldType: "select",
        filterOptions: projectPriorityOptions,
      },
      cell: ({ row }) => {
        const priority = row.original.priority;
        if (!priority) return <span className="text-muted-foreground whitespace-nowrap">-</span>;
        return (
          <div
            className={`${PRIORITY_COLORS[priority] || "bg-slate-100 text-slate-600 border-slate-200"} px-2 py-0.5 rounded-full font-semibold text-xs text-center inline-block`}
          >
            {PRIORITY_LABELS[priority] || priority}
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      filterFn: true,
      meta: {
        fieldType: "select",
        filterOptions: projectStatusOptions,
      },
      cell: ({ row }) => {
        const status = row.original.status || "inactive";
        const displayStatus = status.charAt(0).toUpperCase() + status.slice(1);
        return (
          <StatusBadge status={displayStatus} />
        )
      },
    },
    {
      accessorKey: "completePercentage",
      enableSearching: false,
      filterFn: true,
      meta: { fieldType: "number" },
      header: "Progress",
      enableSorting: false,
      cell: ({ row }) => (
        <ProjectProgressBar value={row.original.completePercentage} />
      ),
    },
    {
      accessorKey: "startDate",
      enableSearching: false,
      filterFn: true,
      meta: { fieldType: "date" },
      header: "Start Date",
      enableSorting: false,
      cell: ({ row }) => (
        <span className="text-muted-foreground whitespace-nowrap">
          {formatDisplayDate(row.original.startDate)}
        </span>
      ),
    },
    {
      accessorKey: "endDate",
      enableSearching: false,
      filterFn: true,
      meta: { fieldType: "date" },
      header: "End Date",
      enableSorting: false,
      cell: ({ row }) => (
        <span className="text-muted-foreground whitespace-nowrap">
          {formatDisplayDate(row.original.endDate)}
        </span>
      ),
    },
    {
      accessorKey: "summary",
      enableSearching: true,
      filterFn: true,
      enableSorting: false,
      header: "Summary",
      cell: ({ row }) => (
        <Readmore text={row.original.summary} maxWidth={180} className="text-muted-foreground" />
      ),
    },
  ];