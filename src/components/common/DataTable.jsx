import * as React from "react";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from "@tanstack/react-table";
import {
  ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, MoreHorizontal,
  ArrowDown, ArrowUp, ArrowUpDown, Inbox
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import ColumnFilter from "./ColumnFilter";

const getPaginationRange = (currentPage, totalPages) => {
  const delta = 2;
  const range = [];

  for (let i = Math.max(2, currentPage - delta); i <= Math.min(totalPages - 1, currentPage + delta); i++) {
    range.push(i);
  }

  if (currentPage - delta > 2) range.unshift("...");
  if (currentPage + delta < totalPages - 1) range.push("...");

  range.unshift(1);
  if (totalPages > 1) range.push(totalPages);

  return range;
};
const getRowId = (row, index) => (row?.id !== undefined && row?.id !== null ? String(row.id) : String(index));

export default function DataTable({
  columns = [],
  data = [],
  meta,
  isLoading = false,
  isError = false,
  searchPlaceholder = "Search...",
  selection = null,
}) {
  const [columnVisibility, setColumnVisibility] = React.useState({});
  // Sorting is server-side (manualSorting). Parent may control it through
  // meta.sorting / meta.onSortChange; otherwise we keep it locally so the
  // header arrows still toggle.
  const [internalSorting, setInternalSorting] = React.useState([]);
  const sorting = meta?.sorting ?? internalSorting;
  const metaRef = React.useRef(meta);
  metaRef.current = meta;

  const handleSortingChange = React.useCallback(
    (updater) => {
      const next = typeof updater === "function" ? updater(sorting) : updater;
      setInternalSorting(next);
      metaRef.current?.onSortChange?.(next);
    },
    [sorting]
  );

  const serialCurrentPage = meta?.pagination?.currentPage ?? 1;
  const serialPerPage = meta?.pagination?.perPage ?? 10;

  const columnsWithSerial = React.useMemo(() => {
    const serialCol = {
      id: "serial",
      header: "#",
      size: 40,
      cell: ({ row }) => (
        <span className="text-muted-foreground text-xs font-medium">
          {(serialCurrentPage - 1) * serialPerPage + row.index + 1}
        </span>
      ),
    };
    if (!selection) return [serialCol, ...columns];

    const selectableRows = data.filter((r) => selection.isSelectable(r));
    const selectedCount = selectableRows.filter((r) => selection.selectedIds.has(String(r.id))).length;
    const allSelected = selectableRows.length > 0 && selectedCount === selectableRows.length;

    const selectCol = {
      id: "select",
      size: 32,
      enableSorting: false,
      header: () => (
        <input
          type="checkbox"
          aria-label="Select all rows on this page"
          className="h-3.5 w-3.5 cursor-pointer accent-primary"
          checked={allSelected}
          disabled={selectableRows.length === 0}
          ref={(el) => { if (el) el.indeterminate = selectedCount > 0 && !allSelected; }}
          onChange={(e) => selection.onToggleAll(selectableRows, e.target.checked)}
        />
      ),
      cell: ({ row }) =>
        selection.isSelectable(row.original) ? (
          <input
            type="checkbox"
            aria-label="Select row"
            className="h-3.5 w-3.5 cursor-pointer accent-primary"
            checked={selection.selectedIds.has(String(row.original.id))}
            onChange={(e) => selection.onToggle(row.original, e.target.checked)}
          />
        ) : null,
    };
    return [selectCol, serialCol, ...columns];
  }, [columns, serialCurrentPage, serialPerPage, selection, data]);

  const table = useReactTable({
    data,
    columns: columnsWithSerial,
    getRowId,
    state: { columnVisibility, sorting },
    onColumnVisibilityChange: setColumnVisibility,
    onSortingChange: handleSortingChange,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualSorting: true,
    // arrows only appear when the page wires server-side sorting (meta.onSortChange)
    enableSorting: Boolean(meta?.onSortChange),
  });

  const hasData = table.getRowModel().rows?.length > 0;

  const totalPages = meta?.pagination?.totalPage || 1;
  const currentPage = meta?.pagination?.currentPage || 1;

  return (
    <div className="w-full space-y-0 animate-in fade-in duration-500 pb-20 md:pb-4">
      <style>{`
        @keyframes yt-loading {
          0% { transform: translateX(-100%) scaleX(0.2); }
          50% { transform: translateX(0%) scaleX(0.5); }
          100% { transform: translateX(100%) scaleX(0.2); }
        }
        @keyframes fade-in-row {
          0% { opacity: 0; transform: translateY(12px); }
          100% { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div className="relative rounded border border-border bg-card shadow-sm overflow-hidden">

        {isLoading && (
          <div className="absolute top-0 left-0 w-full h-[3px] bg-primary/20 z-50 overflow-hidden">
            <div
              className="h-full bg-primary shadow-[0_0_10px_rgba(var(--primary))] rounded-r-full"
              style={{ animation: 'yt-loading 1.5s infinite ease-in-out' }}
            />
          </div>
        )}

        <div className="overflow-x-auto max-h-[calc(100vh-140px)] overflow-y-auto">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} className="bg-muted/30 hover:bg-muted/30 border-b-border">
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id} className="h-6 px-4 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                      {header.isPlaceholder ? null : (
                        <div 
                        className={`flex items-center gap-0.5 `}>
                          {header.column && header.column?.columnDef && (header.column?.columnDef?.enableSearching === true || header.column?.columnDef?.filterFn === true) && (
                            <ColumnFilter 
                              key={`${header.id}-${meta?.filterResetTick ?? 0}`}
                              column={{
                                key: header.column.id,
                                label: typeof header.column.columnDef.header === "string" ? header.column.columnDef.header : header.column.id,
                                fieldType: header.column.columnDef.meta?.fieldType || "text",
                                options: header.column.columnDef.meta?.filterOptions || [],
                                searching: header.column?.columnDef?.enableSearching || false,
                                filtering: header.column?.columnDef?.filterFn || false
                              }}
                              onApply={(filter) => {
                                console.log("COLUMN FILTER:", filter);
                                meta?.onFilterChange?.({
                                  ...filter,
                                  fieldType: header.column.columnDef.meta?.fieldType || "text",
                                });
                              }}
                            />
                          )}
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {header.column.getCanSort() && (
                            <div className={`text-muted-foreground ${header.column.getCanSort() ? "cursor-pointer select-none hover:text-foreground transition-colors" : ""}`} onClick={header.column.getToggleSortingHandler()}>
                              {{
                                asc: <ArrowUp className="h-3 w-3 text-primary" />,
                                desc: <ArrowDown className="h-3 w-3 text-primary" />
                              }[header.column.getIsSorted()] ?? <ArrowUpDown className="h-3 w-3 opacity-40" />}
                            </div>
                          )}
                        </div>
                      )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>

            <TableBody className={isLoading && hasData ? "opacity-60 transition-opacity duration-300 pointer-events-none" : "transition-opacity duration-300"}>
              {isError ? (
                <TableRow>
                  <TableCell colSpan={columnsWithSerial.length} className="h-40 text-center text-destructive font-medium">
                    Something went wrong while fetching data.
                  </TableCell>
                </TableRow>
              ) : hasData ? (
                table.getRowModel().rows.map((row, index) => (
                  <TableRow
                    key={`${row.id}-${currentPage}`}
                    className="border-b border-border hover:bg-accent/40 transition-colors"
                    style={{
                      opacity: 0,
                      animation: 'fade-in-row 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) forwards',
                      animationDelay: `${index * 40}ms`
                    }}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className="py-[3.5px] px-4 text-[12px] text-foreground [&_svg]:w-4 [&_svg]:h-4 [&_svg]:opacity-80">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : isLoading ? (
                Array.from({ length: 0 }).map((_, idx) => (
                  <TableRow key={idx} className="border-b-border">
                    {columnsWithSerial.map((_, cellIdx) => (
                      <TableCell key={cellIdx} className="py-1.5 px-4">
                        <Skeleton className="h-3 w-full rounded-md bg-muted/60" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columnsWithSerial.length} className="h-64 text-center">
                    <div className="flex flex-col items-center justify-center text-muted-foreground animate-in zoom-in duration-300">
                      <Inbox className="h-10 w-10 mb-3 opacity-20" />
                      <p className="text-sm font-medium text-foreground">No records found</p>
                      <p className="text-xs mt-1">Try adjusting your search filters.</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {meta?.pagination && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-1 px-1 py-1 w-full">

          <div className="flex items-center justify-between sm:justify-start w-full sm:w-auto gap-1 text-[11px] text-muted-foreground">
            <div className="flex items-center gap-1">
              <span className="font-medium">Rows:</span>
              <Select
                value={`${meta.pagination.perPage ?? 10}`}
                onValueChange={(val) => meta?.onLimitChange?.(Number(val))}
              >
                <SelectTrigger className="w-[60px] px-2 rounded border border-border bg-card text-[11px] text-foreground font-medium shadow-sm hover:bg-accent/40 transition-colors">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent side="top" className="rounded">
                  {[10, 20, 50, 100].map((size) => (
                    <SelectItem key={size} value={`${size}`} className="text-[10px] cursor-pointer">
                      {size}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <span className="font-medium whitespace-nowrap">
              Page {currentPage} of {totalPages}
            </span>
          </div>

          <div className="flex items-center justify-center gap-1 w-full sm:w-auto">
            <span className="font-medium text-[10px] text-muted-foreground pr-3">Total: {meta.pagination.totalRecord}</span>
            <Button
              variant="ghost"
              className="hidden sm:inline-flex h-7 w-7 p-0 text-muted-foreground hover:text-foreground disabled:opacity-30"
              onClick={() => meta?.onPageChange?.(1)}
              disabled={currentPage === 1 || isLoading}
            >
              <ChevronsLeft className="h-3.5 w-3.5" />
            </Button>

            <Button
              variant="ghost"
              className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground disabled:opacity-30"
              onClick={() => meta?.onPageChange?.(currentPage - 1)}
              disabled={!meta.pagination.prevPage || isLoading}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>

            {getPaginationRange(currentPage, totalPages).map((pageNum, idx) => (
              pageNum === '...' ? (
                <span key={`ellipsis-${idx}`} className="px-1 text-muted-foreground flex items-center justify-center">
                  <MoreHorizontal className="h-3.5 w-3.5" />
                </span>
              ) : (
                <Button
                  key={`page-${pageNum}`}
                  variant="outline"
                  className={`h-5 min-w-[28px] px-1 text-xs transition-all rounded ${pageNum === currentPage
                      ? "border-primary text-primary font-semibold shadow-sm bg-accent/40 hover:bg-accent/40"
                      : "border-border/60 text-muted-foreground font-medium hover:text-foreground hover:bg-accent/40"
                    }`}
                  onClick={() => meta?.onPageChange?.(pageNum)}
                  disabled={isLoading}
                >
                  {pageNum}
                </Button>
              )
            ))}

            <Button
              variant="ghost"
              className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground disabled:opacity-30"
              onClick={() => meta?.onPageChange?.(currentPage + 1)}
              disabled={!meta.pagination.nextPage || isLoading}
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>

            <Button
              variant="ghost"
              className="hidden sm:inline-flex h-7 w-7 p-0 text-muted-foreground hover:text-foreground disabled:opacity-30"
              onClick={() => meta?.onPageChange?.(totalPages)}
              disabled={currentPage === totalPages || isLoading}
            >
              <ChevronsRight className="h-3.5 w-3.5" />
            </Button>
          </div>

        </div>
      )}
    </div>
  );
}