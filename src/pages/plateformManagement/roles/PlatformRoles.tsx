import { useCallback, useEffect, useMemo, useState } from "react";
import { useOutlet } from "react-router-dom";
import { Plus } from "lucide-react";
import ActionButton from "@/components/common/ActionButton";
import ClearFiltersButton from "@/components/common/ClearFiltersButton";
import ConfirmDeleteModal from "@/components/common/ConfirmDeleteModal";
import DataTable from "@/components/common/DataTable";
import ExportButton from "@/components/common/ExportButton";
import SearchWithDropdown from "@/components/common/SearchWithDropdown";
import { notify } from "@/components/Notify";
import { platformRoleColumns } from "@/config/columns/platformRoleColumns";
import { useCommon } from "@/context/CommonContext";
import { useDelete, useFetch } from "@/hooks/api";
import { useListQuery } from "@/hooks/filter/useListQuery";
import { usePagination } from "@/hooks/pagination/usePagination";
import { useAccess } from "@/hooks/useAccess";
import { deriveExportColumns } from "@/services/exportService";
import { HOME, PLATFORM_ROLES } from "@/routes/webRoutes";
import { getApiErrorMessage, getApiList, getApiPagination } from "../moduleFeatureResponse";
import ManagePlatformRolePermissions from "./ManagePlatformRolePermissions";
import PlatformRoleDetail from "./PlatformRoleDetail";

const ROLE_SEARCH_FIELDS = [
  { name: "name", label: "Name" },
  { name: "code", label: "Code" },
];

const PlatformRoles = () => {
  const { setBreadcrumbs, openModal, setUpdateId, isGlobalLoading } = useCommon();
  const { page, limit, handlePagination } = usePagination(10);
  const list = useListQuery(handlePagination);
  const { canModule, canPerformOnRecord, isSuperAdmin, user } = useAccess();
  const canManageRoles = isSuperAdmin || Boolean(user?.isPlatformUser);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [detailRole, setDetailRole] = useState(null);
  const [permissionsRole, setPermissionsRole] = useState(null);

  useEffect(() => {
    setBreadcrumbs([
      { href: HOME, label: "Home" },
      { href: PLATFORM_ROLES, label: "Platform roles" },
    ]);
  }, [setBreadcrumbs]);

  const {
    data: response,
    isLoading: isTableLoading,
    error: listError,
    isError: isListError,
  } = useFetch("platform/roles", null, { page, limit, ...list.params });
  useEffect(() => {
    if (isListError) notify.error(getApiErrorMessage(listError, "Failed to load platform roles"));
  }, [isListError, listError]);

  const roles = getApiList(response, "roles");
  const pagination = getApiPagination(response, "roles");
  const { mutate: deleteRole, isPending: isDeleting } = useDelete("platform/roles", "Platform role");

  const openCreate = () => {
    setUpdateId(null);
    openModal("PLATFORM_ROLE");
  };
  const openPermissions = useCallback((role) => {
    setDetailRole(null);
    setPermissionsRole(role);
  }, []);
  const handleAction = useCallback((actionType, role) => {
    if (actionType === "edit") {
      setUpdateId(role.id);
      openModal("PLATFORM_ROLE");
    }
    else if (actionType === "detail") setDetailRole(role);
    else if (actionType === "delete") setDeleteTarget(role);
    else if (actionType === "permissions") openPermissions(role);
  }, [openModal, openPermissions, setUpdateId]);
  const canPerformRoleAction = useCallback(
    (resource, action, record) =>
      canManageRoles || canPerformOnRecord(resource, action, record),
    [canManageRoles, canPerformOnRecord],
  );
  const columns = useMemo(
    () => platformRoleColumns(
      handleAction,
      { canPerformOnRecord: canPerformRoleAction, isSuperAdmin },
    ),
    [handleAction, canPerformRoleAction, isSuperAdmin],
  );
  const exportColumns = useMemo(() => deriveExportColumns(columns), [columns]);

  const handleDeleteConfirm = () => {
    if (!deleteTarget?.id) return;
    deleteRole(
      { endpoint: `/platform/roles/${deleteTarget.id}`, id: deleteTarget.id },
      { onSuccess: () => setDeleteTarget(null) },
    );
  };

  const meta = {
    pagination: {
      currentPage: pagination.currentPage || page,
      perPage: pagination.perPage || limit,
      totalRecord: pagination.totalRecord || 0,
      totalPage: pagination.totalPage || 1,
      nextPage: pagination.nextPage || false,
      prevPage: pagination.prevPage || false,
    },
    ...list.tableMeta,
    onPageChange: (nextPage) => handlePagination(nextPage, null),
    onLimitChange: (nextLimit) => handlePagination(null, nextLimit),
  };

  const outlet = useOutlet();
  if (outlet) return outlet;

  return (
    <div className="relative h-full max-w-full px-3 pt-1">
      <div className="mb-1 flex w-full flex-row items-center justify-between gap-2">
        <div className="min-w-0 flex-1 md:flex-none">
          <SearchWithDropdown
            searchableField={ROLE_SEARCH_FIELDS}
            searching={list.searching}
            setSearching={list.setSearching}
            maxLength={200}
          />
        </div>
        <div className="flex shrink-0 items-center justify-end gap-1">
          <ClearFiltersButton count={list.activeFilterCount} onClick={list.clearColumnFilters} />
          <ExportButton moduleName="Platform roles" data={roles} columns={exportColumns} />
          {(canManageRoles || canModule("platform_roles", "create")) && (
            <div className="hidden md:block">
              <ActionButton onClick={openCreate} title="Add platform role">
                <Plus size={14} /> Add platform role
              </ActionButton>
            </div>
          )}
        </div>
      </div>

      <DataTable
        columns={columns}
        data={roles}
        meta={meta}
        isLoading={isTableLoading || isDeleting || isGlobalLoading}
        searchPlaceholder="Search platform roles by name or code..."
      />
      {(canManageRoles || canModule("platform_roles", "create")) && (
        <button
          type="button"
          onClick={openCreate}
          aria-label="Add platform role"
          className="fixed bottom-6 right-6 z-50 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg active:scale-90 md:hidden"
        >
          <Plus size={24} strokeWidth={2.5} />
        </button>
      )}

      <PlatformRoleDetail
        isOpen={Boolean(detailRole)}
        onClose={() => setDetailRole(null)}
        roleId={detailRole?.id}
      />
      <ManagePlatformRolePermissions
        key={permissionsRole?.id || "no-role-permissions"}
        isOpen={Boolean(permissionsRole)}
        onClose={() => setPermissionsRole(null)}
        role={permissionsRole}
      />
      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        itemName={deleteTarget?.name || deleteTarget?.code || "this platform role"}
        isPending={isDeleting}
      />
    </div>
  );
};

export default PlatformRoles;
