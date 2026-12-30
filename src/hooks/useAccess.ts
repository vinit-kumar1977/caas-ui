import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import api from "@/services/api";
import { getAccessToken } from "@/lib/tokenManager";

export const ACCESS_QUERY_KEY = "current-user-access";

const accessPayload = (response) => response?.data?.data || response?.data || response || {};

const SCOPE_RANK = { none: 0, own: 1, company: 2, all: 3 };
const ALLOW_ALL = { allowed: true, scope: "all" };
const DENY = { allowed: false, scope: "none" };

const norm = (key) => (key === undefined || key === null ? "" : String(key).trim().toLowerCase());
const widerScope = (a, b) => ((SCOPE_RANK[b] ?? 0) > (SCOPE_RANK[a] ?? 0) ? b : a);

const ACTION_ALIASES = {
  read: ["read", "list"],
  list: ["list", "read"],
};

const isViewingAsMode = () => localStorage.getItem("is_viewing_as") === "true";

const isReadAction = (action) => ["read", "list", "view"].includes(action?.toLowerCase());

const buildAccessIndex = (permissions) => {
  const viewModules = new Set();
  const resources = {};

  permissions.forEach((permission) => {
    Object.entries(permission?.modules || {}).forEach(([key, value]) => {
      if (value?.view) viewModules.add(norm(key));
    });

    Object.entries(permission?.resources || {}).forEach(([key, policy]) => {
      const resourceKey = norm(key);
      if (!resources[resourceKey]) resources[resourceKey] = {};

      Object.entries(policy || {}).forEach(([action, rule]) => {
        if (rule?.allowed !== true) return;
        const scope = rule.scope || "own"; 
        const current = resources[resourceKey][action];
        resources[resourceKey][action] = {
          allowed: true,
          scope: current ? widerScope(current.scope, scope) : scope,
        };
      });
    });
  });

  return { viewModules, resources };
};

export const useAccess = () => {
  const user = useSelector((state) => state.auth?.user);
  const isAuthenticated = useSelector((state) => state.auth?.isAuthenticated);
  const productId = useSelector((state) => state.auth?.productId) || localStorage.getItem("productId");
  const sessionId = localStorage.getItem("session_update") || "restored-session";
  const isSuperAdmin = Boolean(user?.isSA);
  const isOwner = Boolean(user?.isOwner); 
  const isViewingAs = isViewingAsMode();

  const query = useQuery({
    queryKey: [ACCESS_QUERY_KEY, sessionId, user?.id || "anonymous", productId || "default"],
    queryFn: async () => {
      const response = await api.get("/users/me/access", { skipAuthRefresh: true });
      return accessPayload(response.data);
    },
    enabled: isAuthenticated && Boolean(getAccessToken()) && !isSuperAdmin && !isOwner, 
    retry: false,
    staleTime: 60 * 1000,
    refetchOnWindowFocus: true,
  });

  const access = query.data || {};
  const hasFullAccess = access.hasFullAccess === true || isSuperAdmin || isOwner; 
  const permissions = Array.isArray(access.permissions) ? access.permissions : [];

  const index = useMemo(() => buildAccessIndex(permissions), [permissions]);

  const resolvePolicy = (key, action, { requireView }) => {
    if (isViewingAs && !isReadAction(action)) {
        return DENY; 
    }

    if (hasFullAccess) return ALLOW_ALL;

    const resourceKey = norm(key);
    if (!resourceKey) return DENY;
    if (requireView && !index.viewModules.has(resourceKey)) return DENY;

    if (action === "view") return requireView ? ALLOW_ALL : DENY;

    const policies = index.resources[resourceKey] || {};
    const candidates = ACTION_ALIASES[action] || [action];

    let best = null;
    candidates.forEach((name) => {
      const policy = policies[name];
      if (policy && (!best || (SCOPE_RANK[policy.scope] ?? 0) > (SCOPE_RANK[best.scope] ?? 0))) {
        best = policy;
      }
    });

    return best ? { allowed: true, scope: best.scope } : DENY;
  };

  const getPermissionPolicy = (moduleKey, action = "read") =>
    resolvePolicy(moduleKey, action, { requireView: true });

  const canModule = (moduleKey, action = "read") => getPermissionPolicy(moduleKey, action).allowed;

  const canForm = (moduleKey, formKey, action = "read") => {

    if (isViewingAs && !isReadAction(action)) return false;
    
    if (hasFullAccess) return true;
    if (formKey && resolvePolicy(formKey, action, { requireView: false }).allowed) return true;
    return moduleKey ? canModule(moduleKey, action) : false;
  };

  const canPerformOnRecord = (moduleKey, action, record) => {
    if (isViewingAs && !isReadAction(action)) return false;

    if (hasFullAccess) return true;

    const policy = getPermissionPolicy(moduleKey, action);
    if (!policy.allowed) return false;

    if (policy.scope === "all") return true;

    if (policy.scope === "company") {
      const recordCompanyId = record?.companyId;
      const userCompanyId = user?.activeCompanyId || user?.companyId;
      return Boolean(recordCompanyId && userCompanyId && recordCompanyId === userCompanyId);
    }

    if (policy.scope === "own") {
      const ownerId = record?.createdBy?.id ?? record?.createdBy ?? record?.createdById;
      if (ownerId && ownerId === user?.id) return true;
      return norm(moduleKey) === "user" && Boolean(record?.id) && record.id === user?.id;
    }

    return false;
  };

  return {
    ...query,
    access,
    user,
    isSuperAdmin,
    isOwner, 
    hasFullAccess,
    isReady: hasFullAccess || query.isSuccess || query.isError,
    getPermissionPolicy,
    canModule,
    canForm,
    canPerformOnRecord,
  };
};