import api from "@/services/api";
import { useInfiniteQuery } from "@tanstack/react-query";

export const extractNextPage = (lastPage) => {
  if (!lastPage) return undefined;

  const pagination = 
    lastPage?.meta?.pagination || 
    lastPage?.pagination || 
    lastPage?.data?.pagination || 
    lastPage?.data || 
    lastPage;

  if (pagination && (pagination.nextPage === true || pagination.nextPage) && pagination.currentPage < pagination.totalPage) {
    return pagination.currentPage + 1;
  }
  
  return undefined;
};

const fetchInfiniteModuleData = async ({ module, pageParam = 1, params = {} }) => {
  const queryParams = { ...params, page: pageParam };
  const url = module.startsWith("http") ? module : `/${module}`;

  const { data } = await api.get(url, { params: queryParams });
  return data;
};

export const useInfiniteFetch = ({ module, params = {}, options = {} }) => {
  const { queryKey: customQueryKey, enabled = true, ...restOptions } = options;

  const finalQueryKey = customQueryKey
    ? [...(Array.isArray(customQueryKey) ? customQueryKey : [customQueryKey]), "infinite", params]
    : [module, "infinite", params];

  return useInfiniteQuery({
    queryKey: finalQueryKey,
    initialPageParam: 1,
    queryFn: ({ pageParam = 1 }) => fetchInfiniteModuleData({ module, pageParam, params }),
    getNextPageParam: extractNextPage,
    enabled: Boolean(module) && enabled,
    ...restOptions,
  });
};