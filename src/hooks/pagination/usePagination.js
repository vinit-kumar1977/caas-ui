import { useSearchParams } from "react-router-dom";
import { useCallback } from "react";

export const usePagination = (defaultLimit = 10) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Number(searchParams.get("page")) || 1;
  const limit = Number(searchParams.get("limit")) || defaultLimit;

  const handlePagination = useCallback((newPage, newLimit) => {
    const params = new URLSearchParams(searchParams);
    if (newPage) params.set("page", newPage);
    if (newLimit) {
      params.set("limit", newLimit);
      params.set("page", 1); 
    }
    setSearchParams(params);
  }, [searchParams, setSearchParams]);

  return {
    page,
    limit,
    handlePagination,
  };
};