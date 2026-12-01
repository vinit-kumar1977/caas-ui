import { formatDateTime } from "@/hooks/dateTimeFormats";

const TimeStampColumn = ({ columns = [] }) => {
    return columns.map((column) => ({
        accessorKey: column.accessorKey,
        header: column.header,
        filterFn: column.filterFn ?? true,
        enableSorting: column.enableSorting ?? true,
        cell: ({ row }) => (
            <span className="text-muted-foreground">
                {row.original[column.accessorKey]?formatDateTime(row.original[column.accessorKey]):"-"}
            </span>
        ),
    }));
};

export default TimeStampColumn;
