import { useCallback, useMemo, useState } from "react";

/**
 * Server-side column sorting for list pages.
 *
 *   const { page, limit, handlePagination } = usePagination(10);
 *   const { sorting, sortParams, onSortChange } = useSorting(handlePagination);
 *   useFetch("users", null, { page, limit, ...sortParams });
 *   const meta = { ..., sorting, onSortChange };
 *
 * `sorting` uses the TanStack shape [{ id: "name", desc: false }].
 */
export const useSorting = (handlePagination) => {
  const [sorting, setSorting] = useState([]);

  const sortParams = useMemo(
    () =>
      sorting.length
        ? { sortBy: sorting[0].id, sortOrder: sorting[0].desc ? "DESC" : "ASC" }
        : {},
    [sorting]
  );

  const onSortChange = useCallback(
    (next) => {
      setSorting(next);
      // back to first page whenever the order changes
      handlePagination?.(1, null);
    },
    [handlePagination]
  );

  return { sorting, sortParams, onSortChange };
};