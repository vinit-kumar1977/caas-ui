// src/hooks/api/useCreate.js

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

export const addRecordToCache = (queryClient, queryKey, newItem, listKey) => {
  if (!newItem) return;
  const formattedQueryKey = Array.isArray(queryKey) ? queryKey : [queryKey];

  const prependTrimmed = (list, limit) => {
    const next = [newItem, ...list];
    // keep page size: drop the overflow so page never shows more than `limit`
    return limit && next.length > limit ? next.slice(0, limit) : next;
  };

  const cached = queryClient.getQueriesData({ queryKey: formattedQueryKey });

  cached.forEach(([key, oldData]) => {
    if (!oldData) return;

    // key shape from useFetch: [module, params]
    const params = key.find((k) => k && typeof k === "object" && !Array.isArray(k)) || {};
    const page = Number(params.page) || 1;
    const hasFilter = !!(params.search || params.searchField);

    // Only page 1 (unfiltered) can show the new row; every other cached page is stale.
    if (page !== 1 || hasFilter) {
      queryClient.invalidateQueries({ queryKey: key, exact: true });
      return;
    }

    if (oldData.data && Array.isArray(oldData.data[listKey])) {
      const pg = oldData.meta?.pagination;
      const limit = Number(params.limit) || pg?.perPage;
      const totalRecord = (pg?.totalRecord ?? oldData.meta?.totalRecord ?? 0) + 1;

      queryClient.setQueryData(key, {
        ...oldData,
        data: {
          ...oldData.data,
          [listKey]: prependTrimmed(oldData.data[listKey], limit),
        },
        meta: {
          ...oldData.meta,
          totalRecord: (oldData.meta?.totalRecord || 0) + 1,
          ...(pg
            ? {
                pagination: {
                  ...pg,
                  totalRecord,
                  totalPage: limit ? Math.max(Math.ceil(totalRecord / limit), 1) : pg.totalPage,
                  nextPage: limit ? totalRecord > limit : pg.nextPage,
                },
              }
            : {}),
        },
      });
      return;
    }

    if (listKey && Array.isArray(oldData[listKey])) {
      queryClient.setQueryData(key, {
        ...oldData,
        [listKey]: prependTrimmed(oldData[listKey], Number(params.limit) || undefined),
        totalRecord: (oldData.totalRecord || 0) + 1,
      });
      return;
    }

    if (Array.isArray(oldData)) {
      queryClient.setQueryData(key, prependTrimmed(oldData, Number(params.limit) || undefined));
    }
  });
};

const createRecordApi = async (endpoint, body, params = {}, customHeaders = {}, timeout) => {
  const isFormData = body instanceof FormData;
  const headers = isFormData
    ? { ...customHeaders, "Content-Type": undefined }
    : { "Content-Type": "application/json", ...customHeaders };

  const { data } = await api.post(endpoint, body, {
    params,
    headers,
    ...(timeout ? { timeout } : {}),
  });
  return data;
};



export const useCreate = (endpoint, queryKey, moduleName, message = null, options = {}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ body, params, headers }) => {
      return createRecordApi(endpoint, body, params, headers, options.timeout);
    },

    // onSuccess: (response) => {
    //   if (options.enableCache && options.cacheListKey) {
    //     const newItemForCache = getNestedValue(response, options.responseItemKey);
        
    //     if (newItemForCache) {
    //       addRecordToCache(
    //         queryClient, 
    //         queryKey, 
    //         newItemForCache, 
    //         options.cacheListKey
    //       );
    //     }
    //   }

    //   if (!options.disableInvalidate && !options.enableCache) {
    //     queryClient.invalidateQueries({
    //       queryKey: Array.isArray(queryKey) ? queryKey : [queryKey]
    //     });
    //   }


      // if (!options.silentSuccess) {
      //   notify({
      //     type: "success",
      //     message: message || `${moduleName || "Record"} created successfully!`
      //   });
      // }

    //   if (options.onSuccess) {
    //     options.onSuccess(response);
    //   }
    // },

     onSuccess: (response) => {
  // Do cases: 202 ACCEPTED (purana flow, record abhi bana nahi)
  // aur 201 + "Sent for approval" (record Draft me ban gaya, workflow start ho gaya)
  const isAccepted = response?.code === "ACCEPTED";
  const isDraftSent = /sent for approval/i.test(response?.message || "");
  const sentForApproval = isAccepted || isDraftSent;

  try {
    // Record asli me bana hai (Draft) to list cache me daalna hai.
    // Sirf 202 me record exist hi nahi karta, tab cache me mat daalo.
    if (!isAccepted && options.enableCache && options.cacheListKey) {
      const newItemForCache = getNestedValue(response, options.responseItemKey);
      if (newItemForCache) addRecordToCache(queryClient, queryKey, newItemForCache, options.cacheListKey);
    }
    if (sentForApproval || (!options.disableInvalidate && !options.enableCache)) {
      queryClient.invalidateQueries({ queryKey: Array.isArray(queryKey) ? queryKey : [queryKey] });
    }
    // invalidateApproval(queryClient); // Pending list auto refresh
  } catch (e) {
    console.error("[useCreate] post-success refresh failed:", e);
  }

  notify({
    type: "success",
    message: sentForApproval
      ? "Sent to Approval Successfully"
      : message || `${moduleName || "Record"} created`,
  });

  if (options.onSuccess) options.onSuccess(response);
},

    onError: (error, variables, context) => {
      notify({ type: "error", message: getErrorMessage(error, `Failed to create ${moduleName || "record"}`) });
      if (options.onError) options.onError(error, variables, context);
    },
  });
};