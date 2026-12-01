import { useSearchParams } from "react-router-dom";
import { useCallback, useMemo } from "react";

export const useFilters = (options = { ignorePage: false }) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo(() => {
    const entries = Object.fromEntries(searchParams.entries());
    const cleaned = {};
    Object.keys(entries).forEach((key) => {
      const val = entries[key];
      if (val && val !== "ALL" && !["page", "limit", "view"].includes(key)) {
        cleaned[key] = val;
      }
    });
    return cleaned;
  }, [searchParams]);

  const handleFilterChange = useCallback((key, value) => {
    const params = new URLSearchParams(searchParams);
    if (!value || value === "ALL" || value === "") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    if (!options.ignorePage) {
      params.set("page", "1");
    }
    setSearchParams(params);
  }, [searchParams, setSearchParams, options.ignorePage]);

  const clearFilters = useCallback(() => {
    const view = searchParams.get("view");
    const params = new URLSearchParams();
    if (view) params.set("view", view);
    if (!options.ignorePage) {
      params.set("page", "1");
    }
    setSearchParams(params);
  }, [searchParams, setSearchParams, options.ignorePage]);

  return { filters, handleFilterChange, clearFilters };
};