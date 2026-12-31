import ActionColumn from "@/components/common/ActionColumn";
import { StatusCell } from "@/components/common/StatusCell";
import CopyData from "@/components/common/CopyData";
import { moduleStatusOptions } from "@/config/formFields/moduleFormFields";

export const moduleColumns = (onAction, { canPerformOnRecord } = {}) => [
  {
    id: "actions",
    header: "Actions",
    enableSorting: false,
    cell: ({ row }) => (
      <ActionColumn
        record={row.original}
        resource="modules"
        onAction={onAction}
        canPerformOnRecord={canPerformOnRecord}
        actions={["detail", "edit", "delete", "features"]}
      />
    ),
  },
  {
    accessorKey: "name",
    header: "Module",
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
    enableSorting: false,
    cell: ({ row }) => (
      <CopyData text={row.original.code}>
        <span className="whitespace-nowrap font-mono text-xs text-muted-foreground">{row.original.code}</span>
      </CopyData>
    ),
  },
  {
    accessorKey: "routeKey",
    header: "Route key",
    enableSorting: false,
    cell: ({ row }) => <span className="font-mono text-xs text-muted-foreground">{row.original.routeKey}</span>,
  },
  {
    accessorKey: "sortOrder",
    header: "Order",
    enableSorting: false,
    cell: ({ row }) => <span className="text-muted-foreground">{row.original.sortOrder ?? 0}</span>,
  },
  StatusCell(onAction, {
    statusEnum: moduleStatusOptions,
    canPerformOnRecord,
    moduleName: "modules",
  }),
];
