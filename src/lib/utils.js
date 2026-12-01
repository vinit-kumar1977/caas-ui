import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
export const AUTH_BASE_URL = () => {
  let BASE_URL = import.meta.env.VITE_DEV_AUTH_BASE_URL;
  if (import.meta.env.VITE_APP_DEV === "development") {
    BASE_URL = import.meta.env.VITE_AUTH_BASE_URL;
  }
  return BASE_URL;
};

export const MODULE_BASE_URL = ()=>{
  let BASE_URL = import.meta.env.VITE_DEV_MODULE_BASE_URL
  if (import.meta.env.VITE_APP_DEV === 'development'){
    BASE_URL = import.meta.env.VITE_MODULE_BASE_URL
  }
  return BASE_URL
}

