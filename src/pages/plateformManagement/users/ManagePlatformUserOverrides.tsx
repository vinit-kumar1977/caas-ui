import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";
import Offcanvas from "@/components/common/Offcanvas";
import SearchWithDropdown from "@/components/common/SearchWithDropdown";
import { notify } from "@/components/Notify";
import { useFetch, useUpdate } from "@/hooks/api";
import { useListQuery } from "@/hooks/filter/useListQuery";
import { usePagination } from "@/hooks/pagination/usePagination";
import { useAccess } from "@/hooks/useAccess";
import { getApiErrorMessage, getApiList, getApiPagination } from "../moduleFeatureResponse";

const PERMISSION_SEARCH_FIELDS = [
  { name: "code", label: "Code" },
  { name: "name", label: "Name" },
  { name: "resource", label: "Resource" },
  { name: "action", label: "Action" },
];
const ACTIVE_PERMISSION_FILTER = JSON.stringify([
  { field: "status", operator: "equals", value: "active" },
]);

const ManagePlatformUserOverrides = ({ isOpen, onClose, user }) => {
  const queryClient = useQueryClient();
  const { isSuperAdmin } = useAccess();
  const { page, limit, handlePagination } = usePagination(50);
  const list = useListQuery(handlePagination, { defaultSearchField: "code" });
  const [overrideChanges, setOverrideChanges] = useState({});
  const closePanel = () => {
    setOverrideChanges({});
    onClose();
  };
  const params = { page, limit, ...list.params, filters: ACTIVE_PERMISSION_FILTER };
  const overrideEndpoint = `platform/users/${user?.id}/permission-overrides`;

  const {
    data: overrideResponse,
    isLoading: isLoadingOverrides,
    error: overrideError,
    isError: isOverrideError,
  } = useFetch(
    overrideEndpoint,
    null,
    {},
    { enabled: Boolean(isOpen && user?.id), staleTime: 0 },
  );
  const {
    data: permissionResponse,
    isLoading: isLoadingPermissions,
    error: permissionError,
    isError: isPermissionError,
  } = useFetch(
    "platform/permissions",
    null,
    params,
    { enabled: Boolean(isOpen), placeholderData: (previous) => previous },
  );

  useEffect(() => {
    if (isOverrideError) notify.error(getApiErrorMessage(overrideError, "Failed to load platform user permission overrides"));
  }, [isOverrideError, overrideError]);
  useEffect(() => {
    if (isPermissionError) notify.error(getApiErrorMessage(permissionError, "Failed to load active platform permissions"));
  }, [isPermissionError, permissionError]);

  const savedOverrides = useMemo(
    () => getApiList(overrideResponse, "permissionOverrides"),
    [overrideResponse],
  );
  const overrideEffects = useMemo(() => {
    const next = {};
    savedOverrides.forEach((override) => {
      const permissionId = override.permissionId || override.permission?.id;
      if (permissionId && override.permission?.status === "active") {
        next[permissionId] = override.effect;
      }
    });
    Object.entries(overrideChanges).forEach(([permissionId, effect]) => {
      if (effect === "inherit") delete next[permissionId];
      else next[permissionId] = effect;
    });
    return next;
  }, [savedOverrides, overrideChanges]);

  const permissions = getApiList(permissionResponse, "permissions");
  const pagination = getApiPagination(permissionResponse, "permissions");
  const { mutate: replaceOverrides, isPending } = useUpdate({
    endpoint: `/${overrideEndpoint}`,
    queryKey: overrideEndpoint,
    moduleName: "Platform user permission overrides",
  });
  const hasInactiveOverrides = useMemo(
    () => savedOverrides.some((override) => override.permission?.status !== "active"),
    [savedOverrides],
  );
  const exceedsOverrideLimit = Object.keys(overrideEffects).length > 1000;

  const setEffect = (permissionId, effect) => {
    setOverrideChanges((current) => ({ ...current, [permissionId]: effect }));
  };

  const saveOverrides = () => {
    const overrides = Object.entries(overrideEffects).map(([permissionId, effect]) => ({
      permissionId,
      effect,
    }));
    replaceOverrides(
      { body: { overrides } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: [overrideEndpoint] });
          closePanel();
        },
      },
    );
  };

  return (
    <Offcanvas
      open={isOpen}
      onClose={closePanel}
      title="Platform user permission overrides"
      subtitle={user?.name || ""}
      loading={isLoadingOverrides}
      width="55%"
    >
      {isOpen && (
        <div className="space-y-4">
          {!isSuperAdmin && (
            <p role="alert" className="rounded-lg border border-destructive/30 p-3 text-sm text-destructive">
              Only super admins can manage platform user permission overrides.
            </p>
          )}
          <p className="text-sm text-muted-foreground">
            Overrides take precedence over the user&apos;s platform role. Choose inherit to remove an override.
          </p>
          {hasInactiveOverrides && (
            <p className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-sm text-muted-foreground">
              Inactive permissions cannot have overrides; saving will remove their inactive overrides.
            </p>
          )}
          <SearchWithDropdown
            searchableField={PERMISSION_SEARCH_FIELDS}
            searching={list.searching}
            setSearching={list.setSearching}
            maxLength={200}
          />

          <div className="divide-y divide-border overflow-hidden rounded-xl border border-border">
            {isLoadingPermissions ? (
              <p className="p-5 text-sm text-muted-foreground">Loading active permissions…</p>
            ) : permissions.length ? permissions.map((permission) => (
              <div key={permission.id} className="flex flex-wrap items-center gap-3 p-3">
                <ShieldCheck className="size-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground">{permission.name}</p>
                  <p className="font-mono text-xs text-muted-foreground">{permission.code}</p>
                </div>
                <select
                  value={overrideEffects[permission.id] || "inherit"}
                  onChange={(event) => setEffect(permission.id, event.target.value)}
                  disabled={!isSuperAdmin}
                  aria-label={`${permission.name} override`}
                  className="h-8 rounded-md border border-input bg-background px-2 text-xs text-foreground"
                >
                  <option value="inherit">Inherit role</option>
                  <option value="allow">Allow</option>
                  <option value="deny">Deny</option>
                </select>
              </div>
            )) : (
              <p className="p-5 text-sm text-muted-foreground">No active platform permissions found.</p>
            )}
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handlePagination(Math.max(1, page - 1), null)}
                disabled={page <= 1 || isLoadingPermissions}
                className="rounded-md border border-border px-3 py-1.5 text-xs font-medium disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-xs text-muted-foreground">
                Page {pagination.currentPage || page} of {pagination.totalPage || 1}
              </span>
              <button
                type="button"
                onClick={() => handlePagination(page + 1, null)}
                disabled={isLoadingPermissions || !(pagination.nextPage || page < (pagination.totalPage || 1))}
                className="rounded-md border border-border px-3 py-1.5 text-xs font-medium disabled:opacity-40"
              >
                Next
              </button>
            </div>
            <button
              type="button"
              onClick={saveOverrides}
              disabled={!isSuperAdmin || isPending || isLoadingOverrides || isLoadingPermissions || isOverrideError || isPermissionError || exceedsOverrideLimit}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? "Saving…" : `Save ${Object.keys(overrideEffects).length} overrides`}
            </button>
          </div>
          {exceedsOverrideLimit && (
            <p role="alert" className="text-sm text-destructive">
              The backend allows at most 1,000 permission overrides. Remove some overrides before saving.
            </p>
          )}
        </div>
      )}
    </Offcanvas>
  );
};

export default ManagePlatformUserOverrides;
