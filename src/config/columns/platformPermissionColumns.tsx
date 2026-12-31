import ActionColumn from "@/components/common/ActionColumn";
import CopyData from "@/components/common/CopyData";
import { Badge } from "@/components/ui/badge";

export const platformPermissionColumns = (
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
        resource="platform_permissions"
        onAction={onAction}
        canPerformOnRecord={(resource, action, record) => {
          if (action === "read") {
            return canPerformOnRecord ? canPerformOnRecord(resource, action, record) : true;
          }
          return Boolean(isSuperAdmin && !record.isSystem);
        }}
        actions={["detail", "edit", "delete"]}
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
    header: "Permission code",
    enableSorting: true,
    cell: ({ row }) => (
      <CopyData text={row.original.code}>
        <span className="whitespace-nowrap font-mono text-xs text-muted-foreground">{row.original.code}</span>
      </CopyData>
    ),
  },
  {
    accessorKey: "name",
    header: "Permission",
    enableSorting: true,
    cell: ({ row }) => (
      <div className="min-w-[140px]">
        <p className="font-semibold text-foreground">{row.original.name}</p>
      </div>
    ),
  },
  {
    accessorKey: "resource",
    header: "Resource",
    enableSorting: true,
    filterFn: true,
    cell: ({ row }) => <span className="font-mono text-xs text-muted-foreground">{row.original.resource}</span>,
  },
  {
    accessorKey: "action",
    header: "Action",
    enableSorting: true,
    filterFn: true,
    cell: ({ row }) => <span className="font-mono text-xs text-muted-foreground">{row.original.action}</span>,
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
