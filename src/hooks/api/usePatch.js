import { useMutation, useQueryClient } from "@tanstack/react-query";
import { notify } from "@/components/Notify"; 
import api from "@/services/api";

const getNestedValue = (obj, path) => {
  if (!path) return obj;
  if (typeof path === 'function') return path(obj);
  return path.split('.').reduce((acc, part) => acc && acc[part], obj);
};

export const updateRecordInCache = (queryClient, queryKey, updatedItem, listKey, idKey = 'id') => {
  if (!updatedItem || !updatedItem[idKey]) return;

  const formattedQueryKey = Array.isArray(queryKey) ? queryKey : [queryKey];

  queryClient.setQueriesData({ queryKey: formattedQueryKey }, (oldData) => {
    if (!oldData) return oldData;

    if (oldData.data && Array.isArray(oldData.data[listKey])) {
      return {
        ...oldData,
        data: {
          ...oldData.data,
          [listKey]: oldData.data[listKey].map((item) =>
            item[idKey] === updatedItem[idKey] ? { ...item, ...updatedItem } : item
          ),
        },
      };
    }

    if (listKey && Array.isArray(oldData[listKey])) {
      return {
        ...oldData,
        [listKey]: oldData[listKey].map((item) =>
          item[idKey] === updatedItem[idKey] ? { ...item, ...updatedItem } : item
        ),
      };
    }

    if (Array.isArray(oldData)) {
      return oldData.map((item) =>
        item[idKey] === updatedItem[idKey] ? { ...item, ...updatedItem } : item
      );
    }

    return oldData;
  });
};

export const usePatch = ({ queryKey, moduleName = "Record", options = {}, disableInvalidate = false }) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ endpoint, id, data }) => {
      const url = id ? `${endpoint}/${id}` : endpoint;
      const response = await api.patch(url, data);
      return response.data;
    },
    
    onSuccess: (responseData, variables, context) => {
      
      if (options.enableCache && options.cacheListKey) {
        const updatedItemForCache = getNestedValue(responseData, options.responseItemKey);
        
        if (updatedItemForCache) {
          updateRecordInCache(
            queryClient, 
            queryKey, 
            updatedItemForCache, 
            options.cacheListKey,
            options.idKey || 'id'
          );
        }
      }

      if (queryKey && !disableInvalidate && !options.enableCache) {
        queryClient.invalidateQueries({ 
          queryKey: Array.isArray(queryKey) ? queryKey : [queryKey] 
        });
      }
      
      notify({ 
        type: "success", 
        message: responseData?.message || `${moduleName} updated` 
      });

      if (options.onSuccess) options.onSuccess(responseData, variables, context);
    },
    
    onError: (error, variables, context) => {
      notify({
        type: "error",
        message: error?.response?.data?.error?.message || error?.response?.data?.message || error?.message || "Failed to update",
      });

      if (options.onError) options.onError(error, variables, context);
    },
    
    ...options 
  });
};