import ActionColumn from "@/components/common/ActionColumn";
import CopyData from "@/components/common/CopyData";

import { Badge } from "@/components/ui/badge";

export const platformRoleColumns = (
  onAction,
  { canPerformOnRecord, isSuperAdmin } = {},
) => [
  {
    id: "actions",
    header: "Actions",
    enableSorting: false,
    cell: ({ row }) => (
      <ActionColumn
        record={row.original}
        resource="platform_roles"
        onAction={onAction}
        canPerformOnRecord={(resource, action, record) => {
          if (record.isSystem && ["update", "delete"].includes(action)) return false;
          return canPerformOnRecord ? canPerformOnRecord(resource, action, record) : true;
        }}
        actions={
          row.original.isSystem
            ? ["detail"]
            : [
                "detail",
                "edit",
                "delete",
                ...(isSuperAdmin ? ["permissions"] : []),
              ]
        }
      />
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    enableSorting: false,
    filterFn: true,
    meta: {
      fieldType: "select",
      filterOptions: [
        { label: "Active", value: "active" },
        { label: "Inactive", value: "inactive" },
        { label: "Archived", value: "archived" },
      ],
    },
    cell: ({ row }) => (
      <Badge variant={row.original.status === "active" ? "default" : "outline"} className="capitalize">
        {row.original.status || "unknown"}
      </Badge>
    ),
  },
  {
    accessorKey: "code",
    header: "Code",
    enableSorting: true,
    cell: ({ row }) => (
      <CopyData text={row.original.code}>
        <span className="whitespace-nowrap font-mono text-xs text-muted-foreground">{row.original.code}</span>
      </CopyData>
    ),
  },
  {
    accessorKey: "name",
    header: "Role",
    enableSorting: true,
    cell: ({ row }) => (
      <div className="min-w-[140px]">
        <p className="font-semibold text-foreground">{row.original.name}</p>
      </div>
    ),
  },
  {
    accessorKey: "isSystem",
    header: "Type",
    enableSorting: false,
    cell: ({ row }) => (
      <Badge variant={row.original.isSystem ? "secondary" : "outline"}>
        {row.original.isSystem ? "System" : "Custom"}
      </Badge>
    ),
  },
];
