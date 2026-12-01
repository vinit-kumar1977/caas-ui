import Readmore from "@/components/common/Readmore";
import React from "react";
import { taskPriorityOptions, taskStatusOptions } from "@/config/formFields/taskFields";
import {
  Edit,
  Eye,
  Trash2,
  Calendar,
  Users,
  CheckCircle2,
  Clock,
  FolderKanban,
  Package,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { TASK_DETAIL } from "@/routes/webRoutes";
import { Badge } from "@/components/ui/badge";

const PRIORITY_STYLES = {
  low: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-500/10 dark:text-slate-400",
  medium: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400",
  high: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400",
  urgent: "bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400",
};

const PRIORITY_DOT = {
  low: "bg-slate-400",
  medium: "bg-blue-500",
  high: "bg-amber-500",
  urgent: "bg-red-500",
};

const STATUS_STYLES = {
  todo: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-500/10 dark:text-slate-400",
  in_progress: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-400",
  blocked: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400",
  completed: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400",
  cancelled: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400",
};

const formatLabel = (str) => {
  if (!str) return "-";
  return str
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const formatDate = (dateStr) => {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getInitials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

export const taskColumns = (onAction, { canPerformOnRecord }) => [
  {
    id: "actions",
    header: "Actions",
    enableSorting: false,
    cell: ({ row }) => {
      const canReadRecord = canPerformOnRecord ? canPerformOnRecord('task', 'read', row.original) : true;
      const canEditRecord = canPerformOnRecord ? canPerformOnRecord('task', 'update', row.original) : true;
      const canDeleteRecord = canPerformOnRecord ? canPerformOnRecord('task', 'delete', row.original) : true;

      return (
        <div className="flex items-center gap-1">
          {canReadRecord && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-primary hover:text-primary hover:bg-primary/10 rounded-full"
              title="Detail"
            >
              <Link
                to={
                  typeof TASK_DETAIL === "function"
                    ? TASK_DETAIL(row.original.id)
                    : "#"
                }
              >
                <Eye className="h-4 w-4" />
              </Link>
            </Button>
          )}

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
    accessorKey: "key",
    header: "Task Key",
    filterFn: true,
    cell: ({ row }) => (
      <span className="font-mono text-xs font-semibold bg-slate-100 text-slate-700 px-2 py-1 rounded border border-slate-200">
        {row.original.key || "-"}
      </span>
    ),
  },
  {
    accessorKey: "name",
    header: "Task Name",
    filterFn: true,
    cell: ({ row }) => (
      <div className="min-w-[160px]">
        <span className="text-slate-900 font-semibold block truncate">
          {row.original.name || "-"}
        </span>
      </div>
    ),
  },
  {
    id: "project",
    header: "Project",
    cell: ({ row }) => {
      const projectName = row.original.project?.name;
      return projectName ? (
        <div className="flex items-center gap-1.5 text-slate-700 font-medium whitespace-nowrap">
          <FolderKanban className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
          <span>{projectName}</span>
        </div>
      ) : (
        <span className="text-slate-400">-</span>
      );
    },
  },
  {
    id: "product",
    header: "Product",
    cell: ({ row }) => {
      const productName = row.original.product?.name;
      return productName ? (
        <div className="flex items-center gap-1.5 text-slate-700 whitespace-nowrap">
          <Package className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <span>{productName}</span>
        </div>
      ) : (
        <span className="text-slate-400">-</span>
      );
    },
  },
  {
    accessorKey: "priority",
    header: "Priority",
    filterFn: true,
    meta: {
      fieldType: "select",
      filterOptions: taskPriorityOptions,
    },
    cell: ({ row }) => {
      const priority = (row.original.priority || "medium").toLowerCase();
      const colorClass = PRIORITY_STYLES[priority] || PRIORITY_STYLES.medium;
      const dotClass = PRIORITY_DOT[priority] || PRIORITY_DOT.medium;

      return (
        <Badge
          variant="outline"
          className={`${colorClass} px-2.5 py-0.5 rounded-full font-medium inline-flex items-center gap-1.5 whitespace-nowrap`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
          {formatLabel(priority)}
        </Badge>
      );
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    filterFn: true,
    meta: {
      fieldType: "select",
      filterOptions: taskStatusOptions,
    },
    cell: ({ row }) => {
      const status = (row.original.status || "todo").toLowerCase();
      const colorClass = STATUS_STYLES[status] || STATUS_STYLES.todo;

      return (
        <Badge
          variant="outline"
          className={`${colorClass} px-2.5 py-0.5 rounded-full font-semibold whitespace-nowrap`}
        >
          {formatLabel(status)}
        </Badge>
      );
    },
  },
  {
    accessorKey: "completionPercentage",
    header: "Progress",
    enableSorting: false,
    cell: ({ row }) => {
      const pct = Math.min(
        100,
        Math.max(0, Math.round(Number(row.original.completionPercentage ?? 0)))
      );
      const barColor =
        pct === 100
          ? "bg-emerald-500"
          : pct >= 50
          ? "bg-blue-500"
          : "bg-amber-500";

      return (
        <div className="flex items-center gap-2 min-w-[110px]">
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200/60">
            <div
              className={`${barColor} h-full rounded-full transition-all duration-300`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="text-xs font-semibold text-slate-600 w-9 text-right">
            {pct}%
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "completed",
    header: "Completed",
    filterFn: true,
    enableSorting: false,
    meta: {
      fieldType: "boolean",
    },
    cell: ({ row }) => {
      const isCompleted = Boolean(row.original.completed);
      return isCompleted ? (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
          <CheckCircle2 className="h-3.5 w-3.5" /> Yes
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full">
          <Clock className="h-3.5 w-3.5 text-slate-400" /> No
        </span>
      );
    },
  },
  {
    id: "owner",
    header: "Owner",
    cell: ({ row }) => {
      const ownerName = row.original.owner?.name;
      if (!ownerName) return <span className="text-slate-400">-</span>;

      return (
        <div className="flex items-center gap-2 whitespace-nowrap">
          <div className="h-6 w-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center shrink-0">
            {getInitials(ownerName)}
          </div>
          <span className="text-slate-700 font-medium">{ownerName}</span>
        </div>
      );
    },
  },
  {
    id: "vendor",
    header: "Vendor",
    cell: ({ row }) => {
      const vendorName = row.original.vendor?.name;
      return vendorName ? (
        <span className="text-slate-700 font-medium whitespace-nowrap">
          {vendorName}
        </span>
      ) : (
        <span className="text-slate-400">-</span>
      );
    },
  },
  {
    id: "assignees",
    header: "Assignees",
    cell: ({ row }) => {
      const assignees = row.original.assignees || [];
      if (assignees.length === 0) {
        return <span className="text-slate-400 text-xs">Unassigned</span>;
      }
      const MAX_VISIBLE = 3;
      const visible = assignees.slice(0, MAX_VISIBLE);
      const extra = assignees.length - MAX_VISIBLE;

      return (
        <div className="flex items-center -space-x-2">
          {visible.map((item, idx) => {
            const name =
              item?.name || item?.user?.name || item?.user?.email || "";
            return (
              <div
                key={item?.id || item?.assigneeId || idx}
                title={name || `Assignee ${idx + 1}`}
                className="h-8 w-8 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold flex items-center justify-center ring-2 ring-white border border-blue-200 shrink-0"
              >
                {name ? name.trim().charAt(0).toUpperCase() : "?"}
              </div>
            );
          })}
          {extra > 0 && (
            <div
              title={`${extra} more`}
              className="h-8 w-8 rounded-full bg-slate-100 text-slate-600 text-[11px] font-semibold flex items-center justify-center ring-2 ring-white border border-slate-200 shrink-0"
            >
              +{extra}
            </div>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "startDate",
    header: "Start Date",
    enableSorting: false,
    cell: ({ row }) => (
      <div className="flex items-center gap-1.5 text-slate-600 text-xs font-medium whitespace-nowrap">
        <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
        <span>{formatDate(row.original.startDate)}</span>
      </div>
    ),
  },
  {
    accessorKey: "endDate",
    header: "End Date",
    enableSorting: false,
    cell: ({ row }) => (
      <div className="flex items-center gap-1.5 text-slate-600 text-xs font-medium whitespace-nowrap">
        <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
        <span>{formatDate(row.original.endDate)}</span>
      </div>
    ),
  },
  {
    accessorKey: "description",
    enableSorting: false,
    header: "Description",
    cell: ({ row }) => (
      <Readmore text={row.original.description} maxWidth={220} className="text-slate-500 text-xs" />
    ),
  },
];