import Readmore from "@/components/common/Readmore";
import React from "react";
import { taskPriorityOptions, taskStatusOptions } from "@/config/formFields/taskFields";
import { formatDateTime } from "@/lib/date";
import {
  Calendar,
  CheckCircle2,
  Clock,
  FolderKanban,
  Package,
  Activity,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import CopyData from "@/components/common/CopyData";
import ActionColumn from "@/components/common/ActionColumn";
import { useFetch } from "@/hooks/api";
import TaskTimer from "@/components/common/TaskTimer";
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


const getInitials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};
const AVATAR_COLORS = [
  "bg-indigo-100 text-indigo-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-sky-100 text-sky-700",
  "bg-violet-100 text-violet-700",
];

const MAX_VISIBLE_ASSIGNEES = 3;

const looksLikeId = (v) =>
  typeof v === "number" || /^[0-9a-f]{24}$/i.test(v) || /^[0-9a-f-]{32,36}$/i.test(v) || /^\d+$/.test(v);

// Tries the common shapes: {name}, {firstName,lastName}, {user:{...}}, {employee:{...}}, plain string, etc.
const getAssigneeName = (a, userMap = {}) => {
  if (!a) return "";
  // Assignee rows only carry an id (assigneeId) -> resolve the name from the users list
  const refId = typeof a === "object" ? a.assigneeId ?? a.userId : a;
  if (refId && userMap[refId]) return userMap[refId];
  if (typeof a === "string" || typeof a === "number") {
    return looksLikeId(a) ? "" : String(a);
  }
  const u = a.user || a.employee || a.member || a.assignee || a.userId || a;
  if (typeof u === "string") return looksLikeId(u) ? "" : u;
  const full = [u.firstName || u.first_name, u.lastName || u.last_name]
    .filter(Boolean)
    .join(" ");
  return (
    u.name ||
    u.fullName ||
    u.full_name ||
    u.displayName ||
    full ||
    u.userName ||
    u.username ||
    u.label ||
    u.email ||
    ""
  );
};

const getAvatarColor = (name) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0;
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
};

// Renders initials avatars. Loads the users list itself (react-query caches it,
// so all rows share one request) and resolves assigneeId -> name.
const AssigneeAvatars = ({ assignees }) => {
  const { data: usersResponse } = useFetch(
    "users/list",
    null,
    { page: 1, limit: 100 },
    { staleTime: 5 * 60 * 1000 }
  );

  const userMap = React.useMemo(
    () =>
      Object.fromEntries(
        (usersResponse?.data?.users ?? []).map((u) => [u.id, u.name])
      ),
    [usersResponse]
  );

  const visible = assignees.slice(0, MAX_VISIBLE_ASSIGNEES);
  const extra = assignees.length - visible.length;
  const allNames = assignees
    .map((a) => getAssigneeName(a, userMap))
    .filter(Boolean)
    .join(", ");

  return (
    <div className="flex items-center -space-x-2" title={allNames}>
      {visible.map((a, idx) => {
        const name = getAssigneeName(a, userMap);
        return (
          <div
            key={a?.id ?? idx}
            title={name}
            className={`h-7 w-7 rounded-full ring-2 ring-white dark:ring-slate-900 text-[11px] font-bold flex items-center justify-center shrink-0 ${getAvatarColor(name || String(idx))}`}
          >
            {name ? name.trim().charAt(0).toUpperCase() : "?"}
          </div>
        );
      })}
      {extra > 0 && (
        <div
          title={allNames}
          className="h-7 w-7 rounded-full ring-2 ring-white dark:ring-slate-900 bg-slate-100 text-slate-600 text-[11px] font-semibold flex items-center justify-center shrink-0"
        >
          +{extra}
        </div>
      )}
    </div>
  );
};

export const getTaskColumns = (onAction, { canPerformOnRecord, userMap } = {}) => [
  {
    id: "actions",
    header: "Actions",
    enableSorting: false,
    cell: ({ row }) => (
      <ActionColumn
        record={row.original}
        resource="task"
        onAction={onAction}
        canPerformOnRecord={canPerformOnRecord}
        actions={[
          "detail",
          "edit",
          "delete",
        ]}
        approval={{
          form: "tasks",
          invalidateKeys: ["tasks"],
        }}
      />
    ),
  },
  {
    accessorKey: "key",
    header: "Task Key",
    filterFn: true,
    cell: ({ row }) => (
      <CopyData text={row.original.key}>
        <span className="text-muted-foreground font-medium">
          {row.original.key || "-"}
        </span>
      </CopyData>
    ),
  },
  {
    id: "timeTracking",
    header: "Time Tracking",
    enableSorting: false,
    cell: ({ row }) => {
      const canUpdateRecord = canPerformOnRecord
        ? canPerformOnRecord("task", "update", row.original)
        : true;
      return <TaskTimer task={row.original} canTrack={canUpdateRecord} />;
    },
  },
  {
    id: "story",
    header: "Story",
    enableSorting: false,
    cell: ({ row }) => {
      const canReadRecord = canPerformOnRecord ? canPerformOnRecord("task", "read", row.original) : true;
      if (!canReadRecord) return <span className="text-slate-400">-</span>;
      return (
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-10 rounded-xl border border-violet-200 bg-violet-50 text-violet-600 shadow-sm hover:bg-violet-100 hover:text-violet-700"
          onClick={() => onAction("story", row.original)}
          title="Task story"
        >
          <Activity className="h-4 w-4" />
        </Button>
      );
    },
  },
  {
    accessorKey: "name",
    header: "Task Name",
    filterFn: true,
    cell: ({ row }) => (
      <div className="min-w-[160px]">
        <CopyData text={row.original.name}>
          <span className="text-muted-foreground font-medium">
            {row.original.name || "-"}
          </span>
        </CopyData>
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
          <CopyData text={projectName}>
            <FolderKanban className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
            <span className="text-muted-foreground font-medium">
              {projectName || "-"}
            </span>
          </CopyData>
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
          <CopyData text={productName}>
            <Package className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span className="text-muted-foreground font-medium">
              {productName || "-"}
            </span>
          </CopyData>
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
      return <AssigneeAvatars assignees={assignees} />;
    },
  },
  {
    accessorKey: "startDate",
    header: "Start Date",
    enableSorting: false,
    cell: ({ row }) => (
      <div className="flex items-center gap-1.5 text-slate-600 text-xs font-medium whitespace-nowrap">
        <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
        <span>{formatDateTime(row.original.startDate)}</span>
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
        <span>{formatDateTime(row.original.endDate)}</span>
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