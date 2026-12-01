
import { notify } from "@/components/Notify";
import api from "@/services/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
// import { invalidateApproval } from "@/lib/approvalWorkflowUtils";
 
const getErrorMessage = (error, fallback = "Something went wrong") => {
  const resData = error?.response?.data;
 
  const details = resData?.error?.details || resData?.errors?.details || resData?.details;
  if (Array.isArray(details) && details.length > 0 && details[0]?.message) {
    return String(details[0].message);
  }
 
  if (resData?.errors?.message) return String(resData.errors.message);
  if (resData?.error?.message) return String(resData.error.message);
  if (resData?.message) return String(resData.message);
 
  return fallback;
};
 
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
 
const updateApi = async ({ endpoint, body, params = {}, customHeaders = {} }) => {
  const isFormData = body instanceof FormData;
 
  const headers = isFormData
    ? { ...customHeaders, "Content-Type": undefined }
    : { "Content-Type": "application/json", ...customHeaders };
 
  const { data } = await api.put(endpoint, body, { params, headers });
  return data;
};
 
export const useUpdate = ({ endpoint, queryKey, moduleName = "Record", options = {}, disableInvalidate = false }) => {
  const queryClient = useQueryClient();
 
  return useMutation({
    mutationFn: (variables) => {
      const finalEndpoint = variables.endpoint || endpoint;
      return updateApi({ endpoint: finalEndpoint, ...variables });
    },
    onSuccess: (response, variables, context) => {
      if (options.enableCache && options.cacheListKey) {
        const updatedItemForCache = getNestedValue(response, options.responseItemKey);
       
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
 
      if (!disableInvalidate && !options.enableCache && queryKey) {
        queryClient.invalidateQueries({
          queryKey: Array.isArray(queryKey) ? queryKey : [queryKey]
        });
      }
 
      // notify({
      //   type: "success",
      //   message: `${moduleName} updated successfully!`
      // });
            // try { invalidateApproval(queryClient); } catch (e) { console.error(e); }
      notify({
        type: "success",
        message: response?.code === "ACCEPTED"
          ? "Sent to Approval"
          : `${moduleName} updated`,
      });
 
      if (options.onSuccess) options.onSuccess(response, variables, context);
    },
    onError: (error, variables, context) => {
      notify({
        type: "error",
        message: getErrorMessage(error, `Failed to update ${moduleName}`),
      });
 
      if (options.onError) options.onError(error, variables, context);
    },
    ...options
  });
};
 
 