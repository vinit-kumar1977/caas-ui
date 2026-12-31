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
import { platformPermissionColumns } from "@/config/columns/platformPermissionColumns";
import { useCommon } from "@/context/CommonContext";
import { useDelete, useFetch } from "@/hooks/api";
import { useListQuery } from "@/hooks/filter/useListQuery";
import { usePagination } from "@/hooks/pagination/usePagination";
import { useAccess } from "@/hooks/useAccess";
import { deriveExportColumns } from "@/services/exportService";
import { HOME, PLATEFORM_PERMISSIONS } from "@/routes/webRoutes";
import { getApiErrorMessage, getApiList, getApiPagination } from "../moduleFeatureResponse";
import PlateformPermissionDetail from "./PlateformPermissionDetail";

const PERMISSION_SEARCH_FIELDS = [
  { name: "code", label: "Code" },
  { name: "name", label: "Name" },
  { name: "resource", label: "Resource" },
  { name: "action", label: "Action" },
];

const PlateformPermissions = () => {
  const { setBreadcrumbs, openModal, setUpdateId, isGlobalLoading } = useCommon();
  const { page, limit, handlePagination } = usePagination(10);
  const list = useListQuery(handlePagination, { defaultSearchField: "code" });
  const { isSuperAdmin } = useAccess();
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [detailPermission, setDetailPermission] = useState(null);

  useEffect(() => {
    setBreadcrumbs([
      { href: HOME, label: "Home" },
      { href: PLATEFORM_PERMISSIONS, label: "Platform permissions" },
    ]);
  }, [setBreadcrumbs]);

  const {
    data: response,
    isLoading: isTableLoading,
    error: listError,
    isError: isListError,
  } = useFetch("platform/permissions", null, { page, limit, ...list.params });
  useEffect(() => {
    if (isListError) notify.error(getApiErrorMessage(listError, "Failed to load platform permissions"));
  }, [isListError, listError]);

  const permissions = getApiList(response, "permissions");
  const pagination = getApiPagination(response, "permissions");
  const { mutate: deletePermission, isPending: isDeleting } = useDelete(
    "platform/permissions",
    "Platform permission",
  );

  const openCreate = () => {
    setUpdateId(null);
    openModal("PLATFORM_PERMISSION");
  };
  const handleAction = useCallback((actionType, permission) => {
    if (actionType === "edit") {
      setUpdateId(permission.id);
      openModal("PLATFORM_PERMISSION");
    } else if (actionType === "detail") {
      setDetailPermission(permission);
    } else if (actionType === "delete") {
      setDeleteTarget(permission);
    }
  }, [openModal, setUpdateId]);
  const canPerformPermissionAction = useCallback(
    (_resource, action) => action === "read" || isSuperAdmin,
    [isSuperAdmin],
  );

  const columns = useMemo(
    () => platformPermissionColumns(handleAction, {
      canPerformOnRecord: canPerformPermissionAction,
      isSuperAdmin,
    }),
    [handleAction, canPerformPermissionAction, isSuperAdmin],
  );
  const exportColumns = useMemo(() => deriveExportColumns(columns), [columns]);

  const handleDeleteConfirm = () => {
    if (!deleteTarget?.id) return;
    deletePermission(
      { endpoint: `/platform/permissions/${deleteTarget.id}`, id: deleteTarget.id },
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
            searchableField={PERMISSION_SEARCH_FIELDS}
            searching={list.searching}
            setSearching={list.setSearching}
            maxLength={200}
          />
        </div>
        <div className="flex shrink-0 items-center justify-end gap-1">
          <ClearFiltersButton count={list.activeFilterCount} onClick={list.clearColumnFilters} />
          <ExportButton moduleName="Platform permissions" data={permissions} columns={exportColumns} />
          {isSuperAdmin && (
            <div className="hidden md:block">
              <ActionButton onClick={openCreate} title="Add platform permission">
                <Plus size={14} /> Add permission
              </ActionButton>
            </div>
          )}
        </div>
      </div>

      <DataTable
        columns={columns}
        data={permissions}
        meta={meta}
        isLoading={isTableLoading || isDeleting || isGlobalLoading}
        searchPlaceholder="Search permissions by code, name, resource, or action..."
      />
      {isSuperAdmin && (
        <button
          type="button"
          onClick={openCreate}
          aria-label="Add platform permission"
          className="fixed bottom-6 right-6 z-50 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg active:scale-90 md:hidden"
        >
          <Plus size={24} strokeWidth={2.5} />
        </button>
      )}

      <PlateformPermissionDetail
        isOpen={Boolean(detailPermission)}
        onClose={() => setDetailPermission(null)}
        permissionId={detailPermission?.id}
      />
      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        itemName={deleteTarget?.name || deleteTarget?.code || "this platform permission"}
        isPending={isDeleting}
      />
    </div>
  );
};

export default PlateformPermissions;
