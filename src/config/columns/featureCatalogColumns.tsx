import { Badge } from "@/components/ui/badge";
import ActionColumn from "@/components/common/ActionColumn";
import { featureCatalogStatusOptions } from "@/config/formFields/featureCatalogFormFields";

export const featureCatalogColumns = (onAction, { canPerformOnRecord } = {}) => [
  {
    id: "actions",
    header: "Actions",
    enableSorting: false,
    cell: ({ row }) => (
      <ActionColumn
        record={row.original}
        resource="feature_catalogs"
        onAction={onAction}
        canPerformOnRecord={canPerformOnRecord}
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
      filterOptions: featureCatalogStatusOptions,
    },
    cell: ({ row }) => (
      <Badge variant={row.original.status === "active" ? "default" : "outline"} className="capitalize">
        {row.original.status || "unknown"}
      </Badge>
    ),
  },
  {
    accessorKey: "name",
    header: "Feature",
    enableSorting: true,
    filterFn: true,
    cell: ({ row }) => (
      <div className="min-w-[150px]">
        <p className="font-semibold text-foreground">{row.original.name}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{row.original.description || "No description"}</p>
      </div>
    ),
  },
  {
    accessorKey: "featureType",
    header: "Type",
    enableSorting: false,
    cell: ({ row }) => (
      <Badge variant="secondary" className="font-medium capitalize">
        {row.original.featureType}
      </Badge>
    ),
  },
  {
    accessorKey: "features",
    header: "Configuration",
    enableSorting: false,
    cell: ({ row }) => (
      <span className="text-xs text-muted-foreground">
        {Object.keys(row.original.features || {}).length} setting{Object.keys(row.original.features || {}).length === 1 ? "" : "s"}
      </span>
    ),
  },
  {
    accessorKey: "isSystem",
    header: "Scope",
    enableSorting: false,
    cell: ({ row }) => (
      <Badge variant={row.original.isSystem ? "default" : "outline"}>
        {row.original.isSystem ? "System" : "Custom"}
      </Badge>
    ),
  },
];
