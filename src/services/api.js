import { getFreshAccessToken, silentRefresh } from '@/lib/tokenManager';
import axios from 'axios';

let BASE_URL = import.meta.env.VITE_DEV_AUTH_BASE_URL
if (import.meta.env.VITE_APP_DEV === 'development'){
  BASE_URL = import.meta.env.VITE_AUTH_BASE_URL
}

const api = axios.create({
  baseURL: BASE_URL+'/api/v1', 
  headers: {
    'Content-Type': 'application/json',
  },
  // withCredentials: true, 
  timeout: 60000, 
});

api.interceptors.request.use(
  async (config) => {
    // const token = await getFreshAccessToken();
    const token = localStorage.getItem('accessToken')
    //  config.headers['x-trace-id'] = `trace-1234`;
    //  config.headers['x-request-id'] = `request-1234`;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // const activeTenantId = localStorage.getItem('activeTenantId');
    // if (activeTenantId && activeTenantId !== "null" && activeTenantId !== "undefined") {
    //   config.headers['x-tenant-id'] = activeTenantId;
    // }

    // const activeCompanyId = localStorage.getItem('activeCompanyId');
    // if (activeCompanyId && activeCompanyId !== "null" && activeCompanyId !== "undefined") {
    //   config.headers['x-company-id'] = activeCompanyId;
    // }

    // const productId = localStorage.getItem("productId")
    // if(productId){
    //   config.headers['x-product-id'] = productId;
    // }

    // const activeUserId = localStorage.getItem('activeUserId');
    // if (activeUserId && activeUserId !== "null" && activeUserId !== "undefined") {
    //   config.headers['x-other-pending-id'] = activeUserId;
    // }
    return config;
  },
  (error) => Promise.reject(error)
);

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
};

// api.interceptors.response.use(
//   (response) => response,
//   async (error) => {
//     const originalRequest = error.config;

//     // Session replaced by a login on another device: refresh cannot fix this.
//     if (error.response?.data?.code === "SESSION_INVALIDATED") {
//       if (window.location.pathname !== "/login") {
//         window.dispatchEvent(new Event("session-invalidated"));
//       }
//       return Promise.reject(error);
//     }
    
//     const isAuthEndpoint = /\/auth\/(login|refresh-token|logout)(?:[/?]|$)/.test(originalRequest?.url || "");
//     if (
//       !isAuthEndpoint &&
//       originalRequest &&
//       error.response &&
//       error.response.status === 401 &&
//       !originalRequest._retry &&
//       !originalRequest.skipAuthRefresh
//     ) {
//       if (isRefreshing) {
//         return new Promise((resolve, reject) => {
//           failedQueue.push({ resolve, reject });
//         }).then((token) => {
//           originalRequest.headers["Authorization"] = `Bearer ${token}`;
//           return api(originalRequest);
//         }).catch((err) => Promise.reject(err));
//       }
      
//       originalRequest._retry = true;
//       isRefreshing = true;

//       try {
//         const newToken = await silentRefresh(); 
//         if (newToken) {
//           processQueue(null, newToken);
//           originalRequest.headers["Authorization"] = `Bearer ${newToken}`;
//           return api(originalRequest);
//         }

//         processQueue(new Error("Session refresh failed"));
//         return Promise.reject(error);
//       } catch (err) {
//         processQueue(err, null);
//         return Promise.reject(err);
//       } finally {
//         isRefreshing = false;
//       }
//     }
    
//     return Promise.reject(error);
//   }
// );

export default api;