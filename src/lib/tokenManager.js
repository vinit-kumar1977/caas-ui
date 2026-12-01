import { AUTH_BASE_URL } from "./utils";
import axios from "axios";

const BASE_URL = `${AUTH_BASE_URL().replace(/\/+$/, "")}/api/v1`;
const REFRESH_EARLY_MAX_MS = 60_000;
const REFRESH_EARLY_MIN_MS = 1_000;
const REFRESH_RETRY_BASE_MS = 1_000;
const REFRESH_RETRY_MAX_MS = 30_000;

let inMemoryAccessToken = null;
let refreshTimer = null;
let refreshPromise = null;
let retryAttempt = 0;
let nextRefreshAttemptAt = 0;
let redirectingToLogin = false;

const getTokenClaims = (token) => {
  try {
    const payload = token?.split(".")[1];
    if (!payload) return null;
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const decoded = atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "="));
    return JSON.parse(decoded);
  } catch {
    return null;
  }
};

const getTokenExpiry = (token) => {
  const exp = Number(getTokenClaims(token)?.exp);
  return Number.isFinite(exp) && exp > 0 ? exp * 1000 : null;
};

const getRefreshLeadTime = (token) => {
  const claims = getTokenClaims(token);
  const issuedAt = Number(claims?.iat);
  const expiresAt = Number(claims?.exp);
  if (!Number.isFinite(issuedAt) || !Number.isFinite(expiresAt) || expiresAt <= issuedAt) {
    return REFRESH_EARLY_MAX_MS;
  }
  const lifetimeMs = (expiresAt - issuedAt) * 1000;
  return Math.min(REFRESH_EARLY_MAX_MS, Math.max(REFRESH_EARLY_MIN_MS, lifetimeMs * 0.1));
};

const clearRefreshTimer = () => {
  if (refreshTimer !== null) clearTimeout(refreshTimer);
  refreshTimer = null;
};

const scheduleRefresh = () => {
  clearRefreshTimer();
  const token = getAccessToken();
  const expiresAt = getTokenExpiry(token);
  if (!token || !expiresAt) return;

  const delay = Math.max(0, expiresAt - Date.now() - getRefreshLeadTime(token));
  refreshTimer = setTimeout(() => void silentRefresh(), delay);
};

const redirectToLogin = () => {
  if (typeof window === "undefined" || redirectingToLogin) return;
  if (window.location.pathname !== "/login") {
    redirectingToLogin = true;
    window.location.assign("/login");
  }
};

export const getAccessToken = () => {
  if (typeof localStorage !== "undefined") {
    inMemoryAccessToken = localStorage.getItem("accessToken");
  }
  return inMemoryAccessToken;
};

export const clearAuthData = () => {
  clearRefreshTimer();
  retryAttempt = 0;
  nextRefreshAttemptAt = 0;
  inMemoryAccessToken = null;
  if (typeof localStorage !== "undefined") {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("tokenExpiry");
    localStorage.removeItem("user");
    localStorage.removeItem("refreshToken");
  }
  if (typeof document !== "undefined") {
    document.cookie = "refreshToken=; path=/; max-age=0; SameSite=Strict";
  }
};

export const setAuthData = (accessToken) => {
  if (typeof accessToken !== "string" || !accessToken) {
    throw new TypeError("A valid access token is required");
  }

  inMemoryAccessToken = accessToken;
  retryAttempt = 0;
  nextRefreshAttemptAt = 0;
  redirectingToLogin = false;

  if (typeof localStorage !== "undefined") {
    localStorage.setItem("accessToken", accessToken);
    const expiresAt = getTokenExpiry(accessToken);
    if (expiresAt) localStorage.setItem("tokenExpiry", new Date(expiresAt).toISOString());
    else localStorage.removeItem("tokenExpiry");
  }
  scheduleRefresh();
};

const isTransientFailure = (error) => {
  const status = error?.response?.status;
  return !status || status >= 500 || status === 408 || status === 425 || status === 429;
};

const scheduleRetry = () => {
  clearRefreshTimer();
  const delay = Math.min(REFRESH_RETRY_MAX_MS, REFRESH_RETRY_BASE_MS * 2 ** retryAttempt);
  retryAttempt += 1;
  nextRefreshAttemptAt = Date.now() + delay;
  refreshTimer = setTimeout(() => void silentRefresh(), delay);
};

export const silentRefresh = () => {
  if (refreshPromise) return refreshPromise;
  if (Date.now() < nextRefreshAttemptAt) return Promise.resolve(null);

  const tokenAtStart = getAccessToken();
  refreshPromise = (async () => {
    try {
      const refreshUnderLock = async () => {
        const latestToken = getAccessToken();
        const latestExpiry = getTokenExpiry(latestToken);
        if (
          latestToken &&
          latestToken !== tokenAtStart &&
          latestExpiry &&
          latestExpiry > Date.now() + getRefreshLeadTime(latestToken)
        ) {
          setAuthData(latestToken);
          return latestToken;
        }

        const storedRefreshToken = typeof localStorage !== "undefined"
          ? localStorage.getItem("refreshToken")
          : null;

        const response = await axios.post(
          `${BASE_URL}/auth/refresh-token`,
          { refreshToken: storedRefreshToken },
          { withCredentials: true, timeout: 15_000 },
        );
        const accessToken = response?.data?.data?.accessToken ?? response?.data?.accessToken;
        if (typeof accessToken !== "string" || !accessToken) {
          throw new Error("Refresh response did not include an access token");
        }

        const newRefreshToken = response?.data?.data?.refreshToken ?? response?.data?.refreshToken;
        if (newRefreshToken && typeof localStorage !== "undefined") {
          localStorage.setItem("refreshToken", newRefreshToken);
          const isSecure = typeof window !== "undefined" && window.location.protocol === "https:";
          document.cookie = `refreshToken=${newRefreshToken}; path=/; SameSite=Strict${isSecure ? "; Secure" : ""}`;
        }

        setAuthData(accessToken);
        return accessToken;
      };

      // Tabs share localStorage and the refresh cookie. Serialize refreshes so
      // two tabs cannot rotate the same refresh token at the same time.
      if (typeof navigator !== "undefined" && navigator.locks?.request) {
        return await navigator.locks.request("erp-auth-refresh", refreshUnderLock);
      }
      return await refreshUnderLock();
    } catch (error) {
      console.error("Token refresh failed:", error);
      if (isTransientFailure(error)) {
        scheduleRetry();
      } else {
        clearAuthData();
        redirectToLogin();
      }
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
};

export const getFreshAccessToken = async () => {
  const token = getAccessToken();
  const expiresAt = getTokenExpiry(token);
  if (token && expiresAt && expiresAt <= Date.now() + getRefreshLeadTime(token)) {
    return (await silentRefresh()) || getAccessToken();
  }
  return token;
};

export const restoreSessionOnLoad = async () => {0
  const token = getAccessToken();
  const expiresAt = getTokenExpiry(token);
  if (token && expiresAt && expiresAt > Date.now() + getRefreshLeadTime(token)) {
    scheduleRefresh();
    return token;
  }

  return silentRefresh();
};
