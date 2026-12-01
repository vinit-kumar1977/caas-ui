import React, { useEffect, useMemo, useState } from "react";
import {
  Check, Save, ShieldCheck, Info, Layers, Search, ChevronDown, X, SearchX,
} from "lucide-react";
import { useSelector } from "react-redux";
import { useQueryClient } from "@tanstack/react-query";
import { useCreate, useFetch, useUpdate } from "@/hooks/api";
import { notify } from "@/components/Notify";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const VISIBLE_MODULES = 3;
const SCOPE_ORDER = ["all", "company", "own"];
const SCOPE_LABEL = { all: "All", company: "Company", own: "Own" };
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const getAssignmentPermissionIds = (response) => {
  const data = response?.data;
  const records = data?.rolePermissions || data?.permissions || (Array.isArray(data) ? data : []);
  if (!Array.isArray(records)) return [];

  return records
    .map((record) => {
      if (record.permissionId) return record.permissionId;
      if (record.permission?.id) return record.permission.id;
      return record.id;
    })
    .filter(Boolean);
};

const getScopeColor = (scope) => {
  const s = scope?.toLowerCase() || "";
  if (s === "all")
    return "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20";
  if (s === "company")
    return "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20";
  if (s === "own")
    return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20";
  return "bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";
};

const capitalize = (word) => word.charAt(0).toUpperCase() + word.slice(1);

const formatModuleKey = (key = "") => {
  if (UUID_REGEX.test(key)) return "Form";
  return key
    .split(".")
    .map((part) => part.split(/[_-]+/).filter(Boolean).map(capitalize).join(" "))
    .filter(Boolean)
    .join(" › ");
};

const getPermissionModules = (permission) => {
  const modules = permission.modules && typeof permission.modules === "object" ? permission.modules : {};
  const resources = permission.resources && typeof permission.resources === "object" ? permission.resources : {};
  const keys = [...new Set([...Object.keys(modules), ...Object.keys(resources)])];

  if (keys.length === 0 && permission.moduleKey) keys.push(permission.moduleKey);

  return keys.map((key) => {
    const policy = resources[key] || {};
    const byScope = {};
    let total = 0;

    Object.entries(policy).forEach(([action, rule]) => {
      if (!rule?.allowed) return;
      const scope = (rule.scope || "company").toLowerCase();
      if (!byScope[scope]) byScope[scope] = [];
      byScope[scope].push(action);
      total += 1;
    });

    const scopes = Object.keys(byScope).sort((a, b) => {
      const ia = SCOPE_ORDER.indexOf(a);
      const ib = SCOPE_ORDER.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });

    return { key, label: formatModuleKey(key), byScope, scopes, total };
  });
};

const Checkbox = ({ checked, indeterminate = false }) => (
  <div
    className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[4px] border shadow-sm transition-colors
      ${checked || indeterminate
        ? "border-primary bg-primary text-primary-foreground"
        : "border-input bg-background group-hover:border-primary/60"}`}
  >
    {checked && <Check size={12} strokeWidth={3.5} />}
    {!checked && indeterminate && <div className="h-[2px] w-[8px] rounded-full bg-primary-foreground" />}
  </div>
);

const ModuleRow = ({ module }) => (
  <div className="rounded-lg border border-border/50 bg-muted/10 px-3.5 py-3 transition-colors hover:bg-muted/30">
    <div className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2.5">
        <Layers className="h-4 w-4 shrink-0 text-muted-foreground/60" />
        <span className="truncate text-[13px] font-semibold text-foreground/90">{module.label}</span>
      </div>
      <span className="shrink-0 rounded-md bg-background px-2 py-0.5 text-[11px] font-medium text-muted-foreground border border-border/40 shadow-sm">
        {module.total > 0 ? `${module.total} action${module.total === 1 ? "" : "s"}` : "View only"}
      </span>
    </div>

    {module.scopes.length > 0 && (
      <div className="mt-3 flex flex-wrap gap-2">
        {module.scopes.map((scope) => (
          <div
            key={scope}
            className={`inline-flex items-center rounded-md border px-2 py-1 ${getScopeColor(scope)}`}
          >
            <span className="mr-1.5 border-r border-current/30 pr-1.5 text-[10px] font-bold uppercase tracking-wider opacity-90">
              {SCOPE_LABEL[scope] || scope}
            </span>
            <span className="text-[12px] font-medium capitalize opacity-95">
              {module.byScope[scope].join(", ")}
            </span>
          </div>
        ))}
      </div>
    )}
  </div>
);

const RolePermissionsTab = ({ roleId, onSuccess }) => {
  const queryClient = useQueryClient();
  const activeTenantId = useSelector((state) => state.auth?.activeTenantId);
  const [selectedIds, setSelectedIds] = useState([]);
  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("all");
  const [selectedOnly, setSelectedOnly] = useState(false);
  const [expandedIds, setExpandedIds] = useState([]);

  const { data: permissionsResponse, isLoading: isLoadingPermissions } = useFetch(
    "permissions",
    null,
    { limit: 500, status: "active" },
    { enabled: Boolean(activeTenantId), queryKey: ["permissions", activeTenantId, "role-assignment"] }
  );

  const permissions = useMemo(() => {
    const list = permissionsResponse?.data?.permissions || permissionsResponse?.data || [];
    return Array.isArray(list) ? list : [];
  }, [permissionsResponse]);

  const { data: assignmentsResponse, isLoading: isLoadingAssignments } = useFetch(
    "permissions/roles",
    roleId,
    {},
    {
      enabled: Boolean(roleId && activeTenantId),
      staleTime: 0,
      refetchOnMount: "always",
      queryKey: ["permissions/roles", roleId, activeTenantId],
    }
  );

  const assignedIds = useMemo(() => getAssignmentPermissionIds(assignmentsResponse), [assignmentsResponse]);

  useEffect(() => {
    setSelectedIds(assignedIds);
  }, [assignedIds]);

  const hasChanges = useMemo(() => {
    if (selectedIds.length !== assignedIds.length) return true;
    const sortedSelected = [...selectedIds].sort();
    const sortedAssigned = [...assignedIds].sort();
    return sortedSelected.some((id, index) => id !== sortedAssigned[index]);
  }, [selectedIds, assignedIds]);

  const enrichedPermissions = useMemo(
    () => permissions.map((permission) => ({ permission, modules: getPermissionModules(permission) })),
    [permissions]
  );

  const moduleFilterOptions = useMemo(() => {
    const map = new Map();
    enrichedPermissions.forEach(({ modules }) => {
      modules.forEach((m) => {
        if (!map.has(m.key)) map.set(m.key, { key: m.key, label: m.label, count: 0 });
        map.get(m.key).count += 1;
      });
    });
    return Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label));
  }, [enrichedPermissions]);

  const filteredPermissions = useMemo(() => {
    const term = search.trim().toLowerCase();
    return enrichedPermissions.filter(({ permission, modules }) => {
      if (selectedOnly && !selectedIds.includes(permission.id)) return false;
      if (moduleFilter !== "all" && !modules.some((m) => m.key === moduleFilter)) return false;
      if (!term) return true;
      return (
        permission.name?.toLowerCase().includes(term) ||
        permission.description?.toLowerCase().includes(term) ||
        modules.some((m) => m.label.toLowerCase().includes(term) || m.key.toLowerCase().includes(term))
      );
    });
  }, [enrichedPermissions, search, moduleFilter, selectedOnly, selectedIds]);

  const visibleIds = useMemo(() => filteredPermissions.map(({ permission }) => permission.id), [filteredPermissions]);
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
  const someVisibleSelected = visibleIds.some((id) => selectedIds.includes(id));
  const hasActiveFilters = Boolean(search.trim()) || moduleFilter !== "all" || selectedOnly;

  const toggleVisible = () => {
    if (allVisibleSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => [...new Set([...prev, ...visibleIds])]);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setModuleFilter("all");
    setSelectedOnly(false);
  };

  const togglePermission = (permissionId) => {
    setSelectedIds((current) =>
      current.includes(permissionId)
        ? current.filter((id) => id !== permissionId)
        : [...current, permissionId]
    );
  };

  const toggleExpanded = (permissionId) => {
    setExpandedIds((current) =>
      current.includes(permissionId)
        ? current.filter((id) => id !== permissionId)
        : [...current, permissionId]
    );
  };

  const { mutateAsync: createAssignments, isPending: isCreating } = useCreate(
    `/permissions/roles/${roleId}`,
    ["role-permissions", roleId, activeTenantId],
    "Role permissions"
  );

  const { mutateAsync: replaceAssignments, isPending: isReplacing } = useUpdate({
    endpoint: `/permissions/roles/${roleId}`,
    queryKey: ["role-permissions", roleId, activeTenantId],
    moduleName: "Role permissions",
  });

  const isSaving = isCreating || isReplacing;

  const saveAssignments = async () => {
    if (!activeTenantId) {
      notify({ type: "error", message: "Select a tenant before assigning permissions." });
      return;
    }

    const body = { permissionIds: selectedIds };
    const tenantHeaders = { "x-tenant-id": activeTenantId };

    try {
      if (assignedIds.length > 0) {
        await replaceAssignments({ body, customHeaders: tenantHeaders });
      } else if (selectedIds.length > 0) {
        await createAssignments({ body, headers: tenantHeaders });
      } else {
        notify({ type: "warning", message: "No permissions selected." });
        return;
      }

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["permissions/roles", roleId] }),
        queryClient.invalidateQueries({ queryKey: ["role-permissions", roleId, activeTenantId] }),
      ]);

      if (onSuccess) onSuccess();
    } catch (error) {
      console.error("Role permission assignment failed", error);
    }
  };

  if (!activeTenantId) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-amber-200 bg-amber-50 p-8 text-center">
        <ShieldCheck className="mb-4 h-12 w-12 text-amber-400" />
        <h3 className="mb-1.5 text-lg font-semibold text-amber-800">Tenant Required</h3>
        <p className="text-sm text-amber-700">
          Please select an active tenant workspace before managing this role’s permissions.
        </p>
      </div>
    );
  }

  if (isLoadingPermissions || isLoadingAssignments) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-slate-500">
        <div className="mb-5 h-8 w-8 animate-spin rounded-full border-4 border-primary/20 border-t-primary"></div>
        <p className="text-sm font-medium">Loading permission matrix...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24 sm:pb-8">
      <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-sm sm:flex-row sm:items-center">
        <div className="flex items-start gap-4">
          <div className="hidden rounded-lg bg-primary/10 p-3 text-primary sm:block">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">Permissions Matrix</h3>
            <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-muted-foreground">
              Assign permissions to this role. Each permission can grant access across multiple modules with its own action and scope.
            </p>
          </div>
        </div>

        <div className="mt-5 flex shrink-0 items-center justify-end gap-5 sm:mt-0">
          <div className="hidden text-right md:block">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Selected</p>
            <p className="text-2xl font-bold text-primary">
              {selectedIds.length}{" "}
              <span className="text-sm font-medium text-muted-foreground/50">/ {permissions.length}</span>
            </p>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <Button onClick={saveAssignments} disabled={isSaving || !hasChanges} className="min-w-[140px] gap-2 shadow-sm transition-all">
              <Save size={16} /> {isSaving ? "Saving..." : "Save Config"}
            </Button>
            {hasChanges && !isSaving && (
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-amber-600">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                </span>
                Unsaved changes
              </span>
            )}
          </div>
        </div>
      </div>

      {permissions.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 p-12 text-center">
          <Info className="mb-3 h-10 w-10 text-muted-foreground/50" />
          <h4 className="mb-1 font-medium text-foreground">No Permissions Found</h4>
          <p className="text-sm text-muted-foreground">
            There are no active permissions available for this product and tenant context.
          </p>
        </div>
      ) : (
        <>
          {/* Polished Toolbar */}
          <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-sm lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by permission, description or module"
                className="h-10 pl-9 w-full bg-background"
              />
            </div>

            <select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/40 lg:w-56"
            >
              <option value="all">All modules</option>
              {moduleFilterOptions.map((m) => (
                <option key={m.key} value={m.key}>
                  {m.label} ({m.count})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setSelectedOnly((v) => !v)}
              className={`h-10 rounded-md border px-4 text-sm font-medium transition-colors ${
                selectedOnly
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-input bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              Selected only
            </button>

            <div className="flex items-center gap-2 lg:border-l lg:border-border lg:pl-4">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={toggleVisible}
                disabled={visibleIds.length === 0}
                className="h-10 gap-2"
              >
                <Checkbox checked={allVisibleSelected} indeterminate={!allVisibleSelected && someVisibleSelected} />
                {allVisibleSelected ? "Deselect" : "Select"} {hasActiveFilters ? "filtered" : "all"}
              </Button>
              {hasActiveFilters && (
                <Button type="button" variant="ghost" size="sm" onClick={clearFilters} className="h-10 gap-1.5 text-muted-foreground hover:text-destructive">
                  <X size={16} /> Reset
                </Button>
              )}
            </div>
          </div>

          <p className="px-1 text-[13px] font-medium text-muted-foreground">
            Showing {filteredPermissions.length} of {permissions.length} permission
            {permissions.length === 1 ? "" : "s"}
          </p>

          {filteredPermissions.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 p-12 text-center">
              <SearchX className="mb-4 h-10 w-10 text-muted-foreground/50" />
              <h4 className="mb-1.5 text-base font-medium text-foreground">No matching permissions</h4>
              <p className="mb-5 text-sm text-muted-foreground">Try a different search or clear the filters.</p>
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              {filteredPermissions.map(({ permission, modules }) => {
                const selected = selectedIds.includes(permission.id);
                const expanded = expandedIds.includes(permission.id);
                const shownModules = expanded ? modules : modules.slice(0, VISIBLE_MODULES);
                const hiddenCount = modules.length - shownModules.length;
                const totalActions = modules.reduce((sum, m) => sum + m.total, 0);

                return (
                  <div
                    key={permission.id}
                    className={`group flex flex-col overflow-hidden rounded-xl border bg-card shadow-sm transition-all duration-200 ${
                      selected
                        ? "border-primary/60 bg-primary/[0.02] ring-1 ring-primary/20 shadow-primary/5"
                        : "border-border hover:border-primary/40 hover:shadow-md"
                    }`}
                  >
                    <label className="flex cursor-pointer items-start gap-3.5 p-4 sm:p-5">
                      <div className="pt-0.5">
                        <Checkbox checked={selected} />
                        <input
                          className="sr-only"
                          type="checkbox"
                          checked={selected}
                          onChange={() => togglePermission(permission.id)}
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="text-[14.5px] font-semibold text-foreground">{permission.name}</span>
                          <div className="flex items-center gap-1.5">
                            <span className="rounded-full bg-secondary/80 px-2 py-0.5 text-[10px] font-semibold text-secondary-foreground">
                              {modules.length} module{modules.length === 1 ? "" : "s"}
                            </span>
                            <span className="rounded-full bg-secondary/80 px-2 py-0.5 text-[10px] font-semibold text-secondary-foreground">
                              {totalActions} action{totalActions === 1 ? "" : "s"}
                            </span>
                          </div>
                        </div>
                        {permission.description ? (
                          <p className="mt-1 text-[13px] leading-snug text-muted-foreground">{permission.description}</p>
                        ) : (
                          <p className="mt-1 text-[13px] italic text-muted-foreground/50">No description provided</p>
                        )}
                      </div>
                    </label>

                    {modules.length > 0 && (
                      <div className="space-y-2.5 border-t border-border/70 p-3 sm:px-5 sm:pb-5 sm:pt-4 bg-muted/5">
                        {shownModules.map((module) => (
                          <ModuleRow key={module.key} module={module} />
                        ))}

                        {modules.length > VISIBLE_MODULES && (
                          <button
                            type="button"
                            onClick={() => toggleExpanded(permission.id)}
                            className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-md py-1.5 text-[13px] font-medium text-primary hover:bg-primary/10 transition-colors"
                          >
                            <ChevronDown size={16} className={`transition-transform duration-200 ${expanded ? "rotate-180" : ""}`} />
                            {expanded ? "Show less" : `Show ${hiddenCount} more module${hiddenCount === 1 ? "" : "s"}`}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      <div className="fixed bottom-0 left-0 right-0 z-20 flex items-center justify-between border-t border-border bg-background/90 p-4 shadow-lg backdrop-blur-md sm:hidden">
        <div className="flex flex-col">
          <span className="text-xs font-medium uppercase text-muted-foreground">Selected</span>
          <span className="text-sm font-bold text-foreground">
            {selectedIds.length} <span className="font-normal text-muted-foreground">/ {permissions.length}</span>
          </span>
        </div>
        <Button onClick={saveAssignments} disabled={isSaving || !hasChanges} className="shadow-sm">
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
};

export default RolePermissionsTab;