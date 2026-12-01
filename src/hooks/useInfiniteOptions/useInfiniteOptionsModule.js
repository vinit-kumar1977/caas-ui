import { useMemo, useState } from "react";
import { useDebounce } from "./useDebounce"; 
import { useInfiniteFetch } from "../api"; 

export function useInfiniteOptionsModule(endpoint, queryParams = {}, config = {}) {
  const {
    enabled = true,
    dataKey = "data",
    labelKey = "name", 
    valueKey = "id", 
    searchKey = "search",   
    debounceDelay = 500, 
    minSearchLength = 2,
    queryKey,
    staleTime = 0,
    refetchOnMount = "always",
  } = config;

  const [searchTerm, setSearchTerm] = useState("");
  
  const debouncedSearchTerm = useDebounce(searchTerm, debounceDelay, minSearchLength);

  const finalQueryParams = useMemo(() => {
    if (debouncedSearchTerm) {
      return { ...queryParams, [searchKey]: debouncedSearchTerm };
    }
    return queryParams;
  }, [queryParams, debouncedSearchTerm, searchKey]);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    refetch
  } = useInfiniteFetch({
    module: endpoint, 
    params: finalQueryParams, 
    options: { 
      enabled, 
      staleTime, 
      refetchOnMount,
      ...(queryKey ? { queryKey } : {}) 
    } 
  });

  const options = useMemo(() => {
    if (!data) return [];

    const pages = data.pages || [data]; 

    const getNestedValue = (obj, path) => {
      if (typeof path === "function") return path(obj);
      return path.split('.').reduce((acc, part) => acc && acc[part], obj);
    };

    const allItems = pages.flatMap((page) => getNestedValue(page, dataKey) || []);

    return allItems.map((item) => ({
      label: (typeof labelKey === "function" ? labelKey(item) : item[labelKey]) || "Unknown",
      value: item[valueKey] || item._id, 
      originalData: item, 
    }));
  }, [data, dataKey, labelKey, valueKey]);

  return {
    options,
    loadMore: fetchNextPage,
    hasMore: hasNextPage,
    isFetchingMore: isFetchingNextPage,
    isLoading,
    searchTerm,    
    setSearchTerm, 
    refetch
  };
}