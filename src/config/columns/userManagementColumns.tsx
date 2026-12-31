import ActionColumn from "@/components/common/ActionColumn";
import CopyData from "@/components/common/CopyData";
import { Badge } from "@/components/ui/badge";
import { userManagementStatusOptions } from "@/config/formFields/userManagementFormFields";

export const userManagementColumns = (onAction) => [
  {
    id: "actions",
    header: "Actions",
    enableSorting: false,
    cell: ({ row }) => (
      <ActionColumn
        record={row.original}
        resource="user"
        onAction={onAction}
        actions={["detail", "edit", "delete"]}
      />
    ),
  },
  {
    accessorKey: "name",
    header: "Name",
    enableSorting: true,
    cell: ({ row }) => (
      <span className="font-medium text-foreground">{row.original.name || "-"}</span>
    ),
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
    cell: ({ row }) => (
      <span className="text-muted-foreground">{row.original.phoneNumber || "-"}</span>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    enableSorting: true,
    filterFn: true,
    meta: { fieldType: "select", filterOptions: userManagementStatusOptions },
    cell: ({ row }) => (
      <Badge variant={row.original.status === "active" ? "default" : "outline"} className="capitalize">
        {row.original.status || "unknown"}
      </Badge>
    ),
  },
];
