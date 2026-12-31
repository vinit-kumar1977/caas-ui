import ActionColumn from "@/components/common/ActionColumn";
import CopyData from "@/components/common/CopyData";
import { Badge } from "@/components/ui/badge";
import { productStatusOptions } from "@/config/formFields/productFormFields";

export const productColumns = (onAction, { canPerformOnRecord } = {}) => [
    {
      id: "actions",
      header: "Actions",
      enableSorting: false,
      cell: ({ row }) => (
        <ActionColumn
          record={row.original}
          resource="products"
          onAction={onAction}
          canPerformOnRecord={canPerformOnRecord}
          actions={[
            "detail",
            "edit",
            "delete",
            ...(row.original.status === "active" ? ["modules"] : []),
          ]}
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
        filterOptions: productStatusOptions,
      },
      cell: ({ row }) => (
        <Badge variant={row.original.status === "active" ? "default" : "outline"} className="capitalize">
          {row.original.status || "unknown"}
        </Badge>
      ),
    },
    {
      accessorKey: "name",
      header: "Product",
      enableSorting: true,
      filterFn: true,
      cell: ({ row }) => (
        <div className="min-w-[150px]">
          <p className="font-semibold text-foreground">{row.original.name}</p>
        </div>
      ),
    },
    {
      accessorKey: "code",
      header: "Code",
      enableSorting: true,
      filterFn: true,
      cell: ({ row }) => (
        <CopyData text={row.original.code}>
          <span className="whitespace-nowrap font-mono text-xs text-muted-foreground">{row.original.code}</span>
        </CopyData>
      ),
    },
    {
      accessorKey: "subDomain",
      header: "Subdomain",
      enableSorting: false,
      cell: ({ row }) => <span className="font-mono text-xs text-muted-foreground">{row.original.subDomain || "-"}</span>,
    },
    {
      accessorKey: "isPublic",
      header: "Visibility",
      enableSorting: true,
      cell: ({ row }) => (
        <Badge variant={row.original.isPublic ? "secondary" : "outline"}>
          {row.original.isPublic ? "Public" : "Private"}
        </Badge>
      ),
    },
];
