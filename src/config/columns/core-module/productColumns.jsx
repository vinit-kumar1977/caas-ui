import React from "react";
import { getStatusColumn } from "@/components/common/StatusColumn";
import Readmore from "@/components/common/Readmore";
import CopyData from "@/components/common/CopyData";
import ActionColumn from "@/components/common/ActionColumn";
import TimeStampColumn from "@/components/common/TimeStampColumn";

export const productColumns = (onAction, { canPerformOnRecord }) => [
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
          "edit",
          "delete",
        ]}
      />
    ),
  },
  getStatusColumn(onAction, { inactiveValue: "inactive" }),
  {
    accessorKey: "code",
    header: "Product Code",
    enableSorting: true,
    filterFn: true,
    cell: ({ row }) => (
      <CopyData text={row.original.code}>
        <span className="text-muted-foreground whitespace-nowrap">
          {row.original.code}
        </span>
      </CopyData>
    ),
  },
  {
    accessorKey: "name",
    header: "Product Name",
    filterFn: true,
    enableSorting: true,
    cell: ({ row }) => (
      <CopyData text={row.original.name}>
        <span className="text-muted-foreground whitespace-nowrap">
          {row.original.name}
        </span>
      </CopyData>
    ),
  },
  {
    accessorKey: "description",
    header: "Description",
    enableSorting: false,
    cell: ({ row }) => (
      <Readmore text={row.original.description} maxWidth={350} className="text-muted-foreground" />
    ),
  },
    ...TimeStampColumn({
      columns: [
        {
          accessorKey: "createdAt",
          header: "Created At",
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