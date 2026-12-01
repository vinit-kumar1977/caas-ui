import api from "@/services/api"; 
import { useQuery } from "@tanstack/react-query";

const fetchModuleData = async (module, id = null, params = {}) => {
  const url = id ? `/${module}/${id}` : `/${module}`;
  const { data } = await api.get(url, { params });
  return data;
};

export const useFetch = (
  module,
  id = null,
  params = {},
  options = {}
) => {
  const isEnabled = options.enabled !== undefined ? options.enabled : true;

  return useQuery({
    queryKey: id ? [module, id, params] : [module, params],
    queryFn: () => fetchModuleData(module, id, params),
    enabled: !!module && isEnabled, 
    ...options,
  });
};