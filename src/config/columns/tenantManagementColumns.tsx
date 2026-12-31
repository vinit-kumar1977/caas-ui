import ActionColumn from "@/components/common/ActionColumn";
import CopyData from "@/components/common/CopyData";
import { Badge } from "@/components/ui/badge";
import { tenantManagementStatusOptions } from "@/config/formFields/tenantManagementFormFields";

export const tenantManagementColumns = (
  onAction,
  { canPerformOnRecord } = {},
) => [
  {
    id: "actions",
    header: "Actions",
    enableSorting: false,
    cell: ({ row }) => {
      return (
        <ActionColumn
          record={row.original}
          resource="tenant"
          onAction={onAction}
          canPerformOnRecord={canPerformOnRecord}
          actions={["detail", "edit", "delete"]}
        />
      );
    },
  },
  {
    accessorKey: "code",
    header: "Code",
    enableSorting: true,
    cell: ({ row }) => (
      <CopyData text={row.original.code}>
        <span className="whitespace-nowrap font-mono text-xs text-muted-foreground">
          {row.original.code || "-"}
        </span>
      </CopyData>
    ),
  },
  {
    accessorKey: "name",
    header: "Tenant",
    enableSorting: true,
    cell: ({ row }) => (
      <span className="font-medium text-foreground">
        {row.original.name || "-"}
      </span>
    ),
  },
  {
    accessorKey: "subDomain",
    header: "Subdomain",
    enableSorting: true,
    cell: ({ row }) => (
      <span className="font-mono text-xs text-muted-foreground">
        {row.original.subDomain || "-"}
      </span>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    enableSorting: true,
    filterFn: true,
    meta: { fieldType: "select", filterOptions: tenantManagementStatusOptions },
    cell: ({ row }) => (
      <Badge
        variant={row.original.status === "active" ? "default" : "outline"}
        className="capitalize"
      >
        {row.original.status || "unknown"}
      </Badge>
    ),
  },
];
