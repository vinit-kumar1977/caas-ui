import Readmore from "@/components/common/Readmore";
import React from "react";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const ACTION_STYLES = {
  create: "bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-transparent",
  update: "bg-blue-100 text-blue-700 hover:bg-blue-200 border-transparent",
  delete: "bg-rose-100 text-rose-700 hover:bg-rose-200 border-transparent",
  login: "bg-purple-100 text-purple-700 hover:bg-purple-200 border-transparent",
  logout: "bg-slate-100 text-slate-600 hover:bg-slate-200 border-transparent",
};

export const STATUS_STYLES = {
  success: "bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-transparent",
  failed: "bg-rose-100 text-rose-700 hover:bg-rose-200 border-transparent",
};

export const capitalize = (value = "") => value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();

export const formatDateTime = (value) =>
  new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

export const timeAgo = (value) => {
  const minutes = Math.floor((Date.now() - new Date(value).getTime()) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
};

export const getInitials = (name = "") =>
  name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

export const ActionBadge = ({ action }) => (
  <Badge variant="secondary" className={`${ACTION_STYLES[action.toLowerCase()] || ACTION_STYLES.logout} px-2.5 py-0.5 rounded-md font-semibold text-[11px] uppercase tracking-wider`}>
    {capitalize(action)}
  </Badge>
);

export const StatusBadge = ({ status }) => (
  <Badge variant="secondary" className={`${STATUS_STYLES[status.toLowerCase()] || STATUS_STYLES.failed} px-2.5 py-0.5 rounded-md font-semibold text-[11px] uppercase tracking-wider`}>
    {capitalize(status)}
  </Badge>
);

export const UserCell = ({ user }) => (
  <div className="flex items-center gap-3">
    <div className="h-8 w-8 shrink-0 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shadow-sm border border-primary/20">
      {getInitials(user?.name || "System")}
    </div>
    <div className="min-w-0 flex flex-col">
      <span className="text-sm font-semibold text-foreground truncate">{user?.name || "Unknown User"}</span>
      <span className="text-xs text-muted-foreground truncate">{user?.email || "No Email"}</span>
    </div>
  </div>
);

export const getActivityLogColumns = (onView) => [
  {
    accessorKey: "timestamp",
    header: "Time",
    cell: ({ row }) => (
      <div className="flex flex-col">
        <span className="text-sm font-medium text-foreground whitespace-nowrap">{formatDateTime(row.original.timestamp || row.original.createdAt)}</span>
        <span className="text-xs text-muted-foreground">{timeAgo(row.original.timestamp || row.original.createdAt)}</span>
      </div>
    ),
  },
  {
    accessorKey: "user",
    header: "User",
    cell: ({ row }) => <UserCell user={row.original.user || { name: row.original.actorId }} />,
  },
  {
    accessorKey: "action",
    header: "Action",
    cell: ({ row }) => <ActionBadge action={row.original.action} />,
  },
  {
    accessorKey: "module",
    header: "Module",
    cell: ({ row }) => <span className="font-medium text-foreground capitalize">{row.original.module}</span>,
  },
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => {
      let desc = row.original.description;
      if (!desc) {
          const action = row.original.action.toLowerCase();
          const module = row.original.module.toLowerCase();
          desc = `${capitalize(action)} action performed on ${module}`;
      }

      return (
        <Readmore text={desc} maxWidth={280} className="text-muted-foreground" />
      );
    },
  },
  {
    accessorKey: "ipAddress",
    header: "IP Address",
    cell: ({ row }) => <span className="text-muted-foreground font-mono text-xs bg-gray-100 px-1.5 py-0.5 rounded">{row.original?.metadata?.ip || row.original.ipAddress || "N/A"}</span>,
  },
  {
    id: "actions",
    header: "",
    enableSorting: false,
    cell: ({ row }) => (
      <div className="flex justify-end">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-primary hover:text-primary hover:bg-primary/10 rounded-full transition-colors"
          onClick={() => onView(row.original)}
          title="View Details"
        >
          <Eye className="h-4 w-4" />
        </Button>
      </div>
    ),
  },
];