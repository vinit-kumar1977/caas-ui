import React from "react";
import CopyData from "@/components/common/CopyData";
import ActionColumn from "@/components/common/ActionColumn";
import TimeStampColumn from "@/components/common/TimeStampColumn";
import StatusBadge from "@/components/common/StatusBadge";

export const roleStatusOptions = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
]

export const roleColumns = (onAction, { canPerformOnRecord }) => [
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
          "permissions",
          "edit",
          "delete",
        ]}
        approval={{
          form: "roles",
          invalidateKeys: ["roles"],
        }}
      />
    ),
  },
  {
    accessorKey: "name",
    header: "Role Name",
    enableSearching: true,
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
    accessorKey: "status",
    header: "Status",
    meta: {
      fieldType: "select",
      filterOptions: roleStatusOptions,
    },
    enableSearching: false,
    filterFn: true,
    cell: ({ row }) => {
      const rawStatus = row.original.status;
      const statusValue =
        typeof rawStatus === "boolean"
          ? rawStatus
            ? "active"
            : "inactive"
          : rawStatus;

      return <StatusBadge status={statusValue} />;
    },
  },
  ...TimeStampColumn({
    columns: [
      {
        accessorKey: "createdAt",
        header: "Created At",
        enableSearching: false,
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