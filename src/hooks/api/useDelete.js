// src/hooks/api/useDelete.js

import { notify } from "@/components/Notify";
import api from "@/services/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const deleteRecordFromCache = (queryClient, queryKey, deletedItemId, listKey, idKey = 'id') => {
  if (!deletedItemId) return;

  const formattedQueryKey = Array.isArray(queryKey) ? queryKey : [queryKey];

  queryClient.setQueriesData({ queryKey: formattedQueryKey }, (oldData) => {
    if (!oldData) return oldData;

    if (oldData.data && Array.isArray(oldData.data[listKey])) {
      return {
        ...oldData,
        data: {
          ...oldData.data,
          [listKey]: oldData.data[listKey].filter((item) => item[idKey] !== deletedItemId),
        },
        meta: {
          ...oldData.meta,
          totalRecord: Math.max((oldData.meta?.totalRecord || 1) - 1, 0),
        },
      };
    }

    if (listKey && Array.isArray(oldData[listKey])) {
      return {
        ...oldData,
        [listKey]: oldData[listKey].filter((item) => item[idKey] !== deletedItemId),
        totalRecord: Math.max((oldData.totalRecord || 1) - 1, 0),
      };
    }

    if (Array.isArray(oldData)) {
      return oldData.filter((item) => item[idKey] !== deletedItemId);
    }

    return oldData;
  });
};

const deleteApi = async (endpoint) => {
  const { data } = await api.delete(endpoint);
  return data;
};

export const useDelete = (queryKey, moduleName, message = null, options = {}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ endpoint, id }) => deleteApi(endpoint),

    onSuccess: (response, variables, context) => {
      
    
      if (options.enableCache && options.cacheListKey && variables.id) {
        deleteRecordFromCache(
          queryClient,
          queryKey,
          variables.id,          
          options.cacheListKey,
          options.idKey || 'id'
        );
      }

      if (!options.disableInvalidate && !options.enableCache && queryKey) {
        queryClient.invalidateQueries({
          queryKey: Array.isArray(queryKey) ? queryKey : [queryKey]
        });
      }

      notify({
        type: "success",
        message: message || `${moduleName || "Record"} deleted`
      });

      if (options.onSuccess) options.onSuccess(response, variables, context);
    },

    onError: (error, variables, context) => {
      notify({
        type: "error",
        message: error?.response?.data?.error?.message || error?.response?.data?.message || `Failed to delete ${moduleName || "item"}`,
      });

      if (options.onError) options.onError(error, variables, context);
    },
    
    ...options 
  });
};