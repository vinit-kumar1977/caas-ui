import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSorting } from "@/hooks/sorting/useSorting";
import {
  buildFiltersParam,
  normalizeColumnFilter,
  notifyIfInvalid,
} from "@/lib/listQuery";

export const useListQuery = (handlePagination, { defaultSearchField = "name" } = {}) => {
  const { sorting, sortParams, onSortChange } = useSorting(handlePagination);

  const [searching, setSearching] = useState({ searchField: defaultSearchField, searchValue: "" });
  const [columnFilters, setColumnFilters] = useState({});
  // bumped when filters are cleared from outside the header popovers, so their forms reset too
  const [filterResetTick, setFilterResetTick] = useState(0);

  // Back to page 1 when the search text changes. The first render is skipped so a
  // bookmarked ?page=3 is not reset on load.
  const lastSearchValue = useRef(searching.searchValue);
  useEffect(() => {
    if (lastSearchValue.current === searching.searchValue) return;
    lastSearchValue.current = searching.searchValue;
    handlePagination?.(1, null);
  }, [searching.searchValue, handlePagination]);

  // Receives the payload of <ColumnFilter onApply>: { columnKey, operator, value, fieldType, ... }
  const onColumnFilter = useCallback(
    (payload) => {
      if (!payload?.columnKey) return;

      const normalized = normalizeColumnFilter(payload);
      if (notifyIfInvalid(normalized)) return;

      setColumnFilters((prev) => {
        const next = { ...prev };
        if (normalized) next[payload.columnKey] = normalized;
        else delete next[payload.columnKey];
        return next;
      });
      handlePagination?.(1, null);
    },
    [handlePagination]
  );

  // "Clear filters" button: drop every column filter at once and go back to page 1
  const clearColumnFilters = useCallback(() => {
    setColumnFilters({});
    setFilterResetTick((n) => n + 1);
    handlePagination?.(1, null);
  }, [handlePagination]);

  const params = useMemo(() => {
    const next = { ...sortParams };

    const text = searching.searchValue?.trim();
    if (text) {
      next.search = text;
      if (searching.searchField) next.searchField = searching.searchField;
    }

    const filters = buildFiltersParam(columnFilters);
    if (filters) next.filters = filters;

    return next;
  }, [sortParams, searching, columnFilters]);

  const tableMeta = useMemo(
    () => ({ sorting, onSortChange, onFilterChange: onColumnFilter, filterResetTick }),
    [sorting, onSortChange, onColumnFilter, filterResetTick]
  );

  const activeFilterCount = Object.keys(columnFilters).length;

  return {
    params,
    tableMeta,
    searching,
    setSearching,
    columnFilters,
    activeFilterCount,
    clearColumnFilters,
  };
};
