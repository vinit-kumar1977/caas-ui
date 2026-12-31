export const getApiItem = (response, key) =>
  response?.item?.[key] ??
  response?.item?.data?.[key] ??
  response?.data?.[key] ??
  response?.data?.item?.[key] ??
  null;

export const getApiList = (response, key) => {
  const value = getApiItem(response, key);
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  if (Array.isArray(value?.items)) return value.items;
  return [];
};

export const getApiPagination = (response, key) =>
  response?.meta?.pagination ??
  response?.item?.[key]?.pagination ??
  response?.item?.[key]?.meta?.pagination ??
  response?.data?.meta?.pagination ??
  {};

export const getApiErrorMessage = (error, fallback) => {
  const responseMessage =
    error?.response?.data?.error?.message ??
    error?.response?.data?.message;
  if (typeof responseMessage === "string" && responseMessage.trim()) return responseMessage;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};
