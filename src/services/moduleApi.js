import { getAccessToken } from "@/lib/tokenManager";
import axios from "axios";

let BASE_URL = import.meta.env.VITE_DEV_MODULE_BASE_URL
if (import.meta.env.VITE_APP_DEV === 'development'){
  BASE_URL = import.meta.env.VITE_MODULE_BASE_URL
}

const moduleApi = axios.create({
  baseURL: BASE_URL+'/api/v1', 
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, 
  timeout: 10000, 
});

moduleApi.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    //  config.headers['x-trace-id'] = `trace-1234`;
    //  config.headers['x-request-id'] = `request-1234`;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    const activeTenantId = localStorage.getItem('activeTenantId');
    if (activeTenantId && activeTenantId !== "null" && activeTenantId !== "undefined") {
      config.headers['x-tenant-id'] = activeTenantId;
    }
    const activeCompanyId = localStorage.getItem('activeCompanyId');
    if (activeCompanyId && activeCompanyId !== "null" && activeCompanyId !== "undefined") {
      config.headers['x-company-id'] = activeCompanyId;
    }
    // const productId = localStorage.getItem('productId');
    // same source as services/api.js; hard-coded id kept only as a fallback
    const productId = localStorage.getItem("productId") || "4eb2baea-a47b-4bf0-af7d-bb792ce0cd1f"
    if (productId && productId !== "null" && productId !== "undefined") {
      config.headers['x-product-id'] = productId;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default moduleApi;