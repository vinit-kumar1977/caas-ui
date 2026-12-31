import { ShieldCheck } from "lucide-react";
import ActionColumn from "@/components/common/ActionColumn";
import CopyData from "@/components/common/CopyData";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { platformUserStatusOptions } from "@/config/formFields/platformUserFormFields";

export const platformUserColumns = (
  onAction,
  onManageOverrides,
  { canPerformOnRecord, isSuperAdmin } = {},
) => [
  {
    id: "actions",
    header: "Actions",
    enableSorting: false,
    cell: ({ row }) => (
      <div className="flex items-center gap-1">
        <ActionColumn
          record={row.original}
          resource="platform_users"
          onAction={onAction}
          canPerformOnRecord={canPerformOnRecord}
          actions={["detail", "edit", "delete"]}
        />
        {isSuperAdmin && (
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-6 rounded-full"
            title="Manage permission overrides"
            aria-label={`Manage permission overrides for ${row.original.name}`}
            onClick={() => onManageOverrides(row.original)}
          >
            <ShieldCheck className="size-3.5" />
          </Button>
        )}
      </div>
    ),
  },
  {
    accessorKey: "name",
    header: "Name",
    enableSorting: true,
    cell: ({ row }) => <span className="font-medium text-foreground">{row.original.name || "-"}</span>,
  },
  {
    accessorKey: "email",
    header: "Email",
    enableSorting: true,
    cell: ({ row }) => (
      <CopyData text={row.original.email}>
        <span className="text-muted-foreground">{row.original.email || "-"}</span>
      </CopyData>
    ),
  },
  {
    accessorKey: "phoneNumber",
    header: "Phone",
    enableSorting: false,
    cell: ({ row }) => <span className="text-muted-foreground">{row.original.phoneNumber || "-"}</span>,
  },
  {
    accessorKey: "status",
    header: "Status",
    enableSorting: true,
    filterFn: true,
    meta: { fieldType: "select", filterOptions: platformUserStatusOptions },
    cell: ({ row }) => (
      <Badge variant={row.original.status === "active" ? "default" : "outline"} className="capitalize">
        {row.original.status || "unknown"}
      </Badge>
    ),
  },
  {
    accessorKey: "lastLoginAt",
    header: "Last login",
    enableSorting: false,
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-xs text-muted-foreground">
        {row.original.lastLoginAt ? new Date(row.original.lastLoginAt).toLocaleString() : "Never"}
      </span>
    ),
  },
];
