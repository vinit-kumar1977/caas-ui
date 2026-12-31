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
import { getApiErrorMessage, getApiItem, getApiList, getApiPagination } from "../moduleFeatureResponse";

const PERMISSION_SEARCH_FIELDS = [
  { name: "code", label: "Code" },
  { name: "name", label: "Name" },
  { name: "resource", label: "Resource" },
  { name: "action", label: "Action" },
];
const ACTIVE_PERMISSION_FILTER = JSON.stringify([
  { field: "status", operator: "equals", value: "active" },
]);

const ManagePlatformRolePermissions = ({ isOpen, onClose, role }) => {
  const queryClient = useQueryClient();
  const { isSuperAdmin } = useAccess();
  const { page, limit, handlePagination } = usePagination(50);
  const list = useListQuery(handlePagination, { defaultSearchField: "code" });
  const [selection, setSelection] = useState(null);
  const closePanel = () => {
    setSelection(null);
    onClose();
  };
  const params = {
    page,
    limit,
    ...list.params,
    filters: ACTIVE_PERMISSION_FILTER,
  };
  const {
    data: roleResponse,
    isLoading: isLoadingRole,
    error: roleError,
    isError: isRoleError,
  } = useFetch(
    "platform/roles",
    role?.id,
    {},
    { enabled: Boolean(isOpen && role?.id), staleTime: 0 },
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
    if (isRoleError) notify.error(getApiErrorMessage(roleError, "Failed to load role permissions"));
  }, [isRoleError, roleError]);
  useEffect(() => {
    if (isPermissionError) notify.error(getApiErrorMessage(permissionError, "Failed to load active platform permissions"));
  }, [isPermissionError, permissionError]);

  const roleDetail = getApiItem(roleResponse, "role");
  const roleData = roleDetail?.role || roleDetail;
  const rolePermissions = useMemo(
    () => Array.isArray(roleDetail?.permissions) ? roleDetail.permissions : [],
    [roleDetail],
  );
  const assignedIds = useMemo(
    () => rolePermissions
      .map((assignment) => assignment.permissionId || assignment.permission?.id)
      .filter(Boolean),
    [rolePermissions],
  );
  const selectedIds = selection ?? assignedIds;
  const unavailableSelectedIds = rolePermissions
    .filter((assignment) => {
      const permissionId = assignment.permissionId || assignment.permission?.id;
      return selectedIds.includes(permissionId) && assignment.permission?.status !== "active";
    })
    .map((assignment) => assignment.permissionId || assignment.permission?.id)
    .filter(Boolean);
  const permissions = getApiList(permissionResponse, "permissions");
  const pagination = getApiPagination(permissionResponse, "permissions");
  const requestExceedsLimit =
    new TextEncoder().encode(JSON.stringify({ permissionIds: selectedIds })).length > 8 * 1024;
  const { mutate: replacePermissions, isPending } = useUpdate({
    endpoint: `/platform/roles/${role?.id}/permissions`,
    queryKey: "platform/roles",
    moduleName: "Role permissions",
  });

  const togglePermission = (permissionId) => {
    setSelection((current) => {
      const next = new Set(current ?? assignedIds);
      if (next.has(permissionId)) next.delete(permissionId);
      else next.add(permissionId);
      return [...next];
    });
  };

  const savePermissions = () => {
    replacePermissions(
      { body: { permissionIds: selectedIds } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["platform/roles", role.id] });
          closePanel();
        },
      },
    );
  };

  const canManage = isSuperAdmin && Boolean(roleData) && !isRoleError && !(roleData?.isSystem ?? role?.isSystem);

  return (
    <Offcanvas
      open={isOpen}
      onClose={closePanel}
      title="Manage role permissions"
      subtitle={role?.name || ""}
      loading={isLoadingRole}
      width="50%"
    >
      {isOpen && (
        <div className="space-y-4">
          {!canManage && (
            <p role="alert" className="rounded-lg border border-destructive/30 p-3 text-sm text-destructive">
              Only super admins can change permissions for custom platform roles.
            </p>
          )}
          <p className="text-sm text-muted-foreground">
            Only active platform permissions can be assigned. Remove inactive assignments before saving; saving replaces the role&apos;s complete permission set.
          </p>

          {rolePermissions.length > 0 && (
            <section className="space-y-2 rounded-xl border border-border p-3">
              <h3 className="text-xs font-semibold text-foreground">Currently assigned</h3>
              <div className="flex flex-wrap gap-2">
                {rolePermissions.map((assignment) => {
                  const permissionId = assignment.permissionId || assignment.permission?.id;
                  if (!permissionId) return null;
                  const isSelected = selectedIds.includes(permissionId);
                  return (
                    <span key={permissionId} className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs text-foreground">
                      {assignment.permission?.code || assignment.permission?.name || "Permission"}
                      {assignment.permission?.status !== "active" && (
                        <span className="text-destructive">inactive</span>
                      )}
                      <button
                        type="button"
                        onClick={() => isSelected && togglePermission(permissionId)}
                        disabled={!canManage || !isSelected}
                        className="font-semibold text-primary disabled:cursor-default disabled:text-muted-foreground"
                      >
                        {isSelected ? "Remove" : "Will be removed"}
                      </button>
                    </span>
                  );
                })}
              </div>
            </section>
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
            ) : permissions.length ? permissions.map((permission) => {
              const checked = selectedIds.includes(permission.id);
              return (
                <label key={permission.id} className="flex cursor-pointer items-start gap-3 p-4 transition-colors hover:bg-muted/40">
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={!canManage}
                    onChange={() => togglePermission(permission.id)}
                    className="mt-1 size-4 accent-primary"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
                      <ShieldCheck className="size-3.5 text-muted-foreground" />
                      {permission.name}
                    </span>
                    <span className="mt-1 block font-mono text-xs text-muted-foreground">{permission.code}</span>
                    {permission.description && (
                      <span className="mt-1 block text-xs text-muted-foreground">{permission.description}</span>
                    )}
                  </span>
                  <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                    {permission.resource}.{permission.action}
                  </span>
                </label>
              );
            }) : (
              <p className="p-5 text-sm text-muted-foreground">No active permissions found.</p>
            )}
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handlePagination(Math.max(1, page - 1), null)}
                disabled={page <= 1 || isLoadingPermissions}
                className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-foreground disabled:opacity-40"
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
                className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-foreground disabled:opacity-40"
              >
                Next
              </button>
            </div>
            <button
              type="button"
              onClick={savePermissions}
              disabled={!canManage || isPending || isLoadingRole || isLoadingPermissions || isPermissionError || requestExceedsLimit || unavailableSelectedIds.length > 0}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? "Saving…" : `Save ${selectedIds.length} permissions`}
            </button>
          </div>
          {requestExceedsLimit && (
            <p role="alert" className="text-sm text-destructive">
              Selected permission IDs exceed the server&apos;s 8 KB request limit. Remove some selections before saving.
            </p>
          )}
        </div>
      )}
    </Offcanvas>
  );
};

export default ManagePlatformRolePermissions;
