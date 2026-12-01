import Readmore from "@/components/common/Readmore";
import React from "react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { StatusToggle } from "@/components/common/StatusToggle";
import { USER_GROUP_DETAIL } from "@/routes/webRoutes";
import { formatDisplayDate } from "@/lib/date";
import { groupStatusOptions, groupTypeOptions } from "@/config/formFields/userGroupFormFields";
import ActionColumn from "@/components/common/ActionColumn";
import StatusBadge from "@/components/common/StatusBadge";
import { UserPlus } from "lucide-react";

const capitalize = (value) => (value ? value.charAt(0).toUpperCase() + value.slice(1) : "-");

export const GroupTypeBadge = ({ type }) => {
  const isDynamic = String(type).toLowerCase() === "dynamic";
  return (
    <Badge
      variant="outline"
      className={`${isDynamic
        ? "bg-violet-100 text-violet-700 border-violet-200"
        : "bg-sky-100 text-sky-700 border-sky-200"
        } px-2.5 py-0.5 rounded-full font-semibold`}
    >
      {capitalize(type)}
    </Badge>
  );
};

export const GroupStatusBadge = ({ isActive }) => (
  <Badge
    variant="outline"
    className={`${isActive
      ? "bg-emerald-100 text-emerald-700 border-emerald-200"
      : "bg-red-100 text-red-700 border-red-200"
      } px-2.5 py-0.5 rounded-full font-semibold`}
  >
    {isActive ? "Active" : "Inactive"}
  </Badge>
);

export const GroupActiveSwitch = ({ isActive, onToggle, disabled = false, canUpdate = true, toggleKey }) => {
  if (!canUpdate) return <GroupStatusBadge isActive={!!isActive} />;
  return (
    <StatusToggle
      status={isActive ? "active" : "inactive"}
      activeValue="active"
      inactiveValue="inactive"
      disabled={disabled}
      toggleKey={toggleKey}
      onToggle={(nextStatus) => onToggle(nextStatus === "active")}
    />
  );
};

export const userGroupColumns = (onAction, { canCreate = false, canUpdate = true, canPerformOnRecord } = {}) => [
  {
    id: "actions",
    header: "Actions",
    enableSorting: false,
    cell: ({ row }) => (
      <div className="flex items-center gap-1">
        <ActionColumn
          record={row.original}
          resource="user-groups"
          onAction={onAction}
          canPerformOnRecord={canPerformOnRecord}
          actions={[
            "detail",
            "edit",
            "delete",
          ]}
        />
        {canCreate && (
          <button
            type="button"
            title="Add Members"
            onClick={(e) => {
              e.stopPropagation();
              onAction("add-members", row.original);
            }}
            className="p-1.5 rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors cursor-pointer"
          >
            <UserPlus className="h-4 w-4" />
          </button>
        )}
      </div>
    ),
  },
  {
    accessorKey: "name",
    header: "Group Name",
    enableSearching: true,
    filterFn: true,
    cell: ({ row }) => (
      <span className="font-semibold text-foreground whitespace-nowrap">
        {row.original.name}
      </span>
    ),
  },
  {
    accessorKey: "code",
    enableSearching: true,
    filterFn: true,
    header: "Code",
    cell: ({ row }) => (
      <span className="text-muted-foreground bg-slate-100 px-2 py-1 rounded-md text-xs font-mono">
        {row.original.code}
      </span>
    ),
  },
  {
    accessorKey: "groupType",
    header: "Type",
    enableSorting: false,
    enableSearching: false,
    filterFn: true,
    meta: { fieldType: "select", filterOptions: groupTypeOptions },
    cell: ({ row }) => <GroupTypeBadge type={row.original.groupType} />,
  },
  {
    accessorKey: "memberCount",
    header: "Members",
    // memberCount is computed by the API, so it is not a sortable column
    enableSorting: false,
    enableSearching: false,
    filterFn: true,
    meta: { fieldType: "number" },
    cell: ({ row }) => (
      <span className="font-medium text-foreground">{row.original.memberCount ?? 0}</span>
    ),
  },
  {
    accessorKey: "description",
    header: "Description",
    enableSorting: false,
    cell: ({ row }) => (
      <Readmore text={row.original.description} maxWidth={260} className="text-muted-foreground" />
    ),
  },
  {
    accessorKey: "isActive",
    header: "Status",
    enableSorting: false,
    enableSearching: false,
    filterFn: true,
    meta: { fieldType: "select", filterOptions: groupStatusOptions },
    cell: ({ row }) => {
      const rawStatus = row.original.isActive;
      const statusValue =
        typeof rawStatus === "boolean"
          ? rawStatus
            ? "active"
            : "inactive"
          : rawStatus;

      return <StatusBadge status={statusValue} />;
    },
  },
  // {
  //   accessorKey: "isActive",
  //   header: "Status",
  //   enableSorting: false,
  //   enableSearching: false,
  //   filterFn: true,
  //   meta: { fieldType: "select", filterOptions: groupStatusOptions },
  //   cell: ({ row }) => {
  //     const group = row.original;
  //     return (
  //       <GroupActiveSwitch
  //         isActive={group.isActive}
  //         canUpdate={canUpdate}
  //         toggleKey={`user-group-active:${group.id}`}
  //         onToggle={(next) => onAction("toggle", group, next)}
  //       />
  //     );
  //   },
  // },
  {
    accessorKey: "createdAt",
    enableSearching: false,
    filterFn: true,
    meta: { fieldType: "date" },
    header: "Created",
    cell: ({ row }) => (
      <span className="text-muted-foreground text-xs">{formatDisplayDate(row.original.createdAt) || "-"}</span>
    ),
  },
];