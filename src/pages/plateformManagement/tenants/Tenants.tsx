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
import { tenantManagementColumns } from "@/config/columns/tenantManagementColumns";
import { useCommon } from "@/context/CommonContext";
import { useDelete, useFetch } from "@/hooks/api";
import { useListQuery } from "@/hooks/filter/useListQuery";
import { usePagination } from "@/hooks/pagination/usePagination";
import { useAccess } from "@/hooks/useAccess";
import { useSelector } from "react-redux";
import { deriveExportColumns } from "@/services/exportService";
import { HOME, TENANTS } from "@/routes/webRoutes";
import {
  getApiErrorMessage,
  getApiList,
  getApiPagination,
} from "../moduleFeatureResponse";
import ManageTenant from "./ManageTenant";
import TenantDetail from "./TenantDetail";

const TENANT_SEARCH_FIELDS = [
  { name: "name", label: "Name" },
  { name: "code", label: "Code" },
];

const Tenants = () => {
  const { setBreadcrumbs, isGlobalLoading } = useCommon();
  const { page, limit, handlePagination } = usePagination(10);
  const list = useListQuery(handlePagination, { defaultSearchField: "name" });
  const { canPerformOnRecord, canModule, isSuperAdmin, user } = useAccess();
  const activeTenantId = useSelector((state) => state.auth?.activeTenantId);
  const activeProductId = useSelector((state) => state.auth?.productId);
  const [formTenant, setFormTenant] = useState(null);
  const [detailTenant, setDetailTenant] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    setBreadcrumbs([
      { href: HOME, label: "Home" },
      { href: TENANTS, label: "Tenants" },
    ]);
  }, [setBreadcrumbs]);

  const {
    data: response,
    isLoading: isTableLoading,
    error,
    isError,
  } = useFetch("tenants", null, { page, limit, ...list.params });
  useEffect(() => {
    if (isError)
      notify.error(getApiErrorMessage(error, "Failed to load tenants"));
  }, [isError, error]);

  const tenants = getApiList(response, "tenants");
  const pagination = getApiPagination(response, "tenants");
  const { mutate: deleteTenant, isPending: isDeleting } = useDelete(
    "tenants",
    "Tenant",
  );
  const canCreateTenant =
    isSuperAdmin ||
    Boolean(user?.isPlatformUser) ||
    canModule("tenants", "create");
  const canPerformTenantAction = useCallback(
    (resource, action, record) => {
      if (user?.isPlatformUser && record?.id === activeTenantId) return true;
      return canPerformOnRecord(resource, action, record);
    },
    [user?.isPlatformUser, activeTenantId, canPerformOnRecord],
  );

  const openCreate = () => setFormTenant({ mode: "create" });
  const handleAction = useCallback((action, tenant) => {
    if (action === "edit") setFormTenant(tenant);
    else if (action === "detail") setDetailTenant(tenant);
    else if (action === "delete") setDeleteTarget(tenant);
  }, []);

  const columns = useMemo(
    () =>
      tenantManagementColumns(handleAction, {
        canPerformOnRecord: canPerformTenantAction,
        activeTenantId,
        hasActiveProduct: Boolean(activeProductId),
      }),
    [handleAction, canPerformTenantAction, activeTenantId, activeProductId],
  );
  const exportColumns = useMemo(() => deriveExportColumns(columns), [columns]);

  const confirmDelete = () => {
    if (!deleteTarget?.id) return;
    deleteTenant(
      { endpoint: `/tenants/${deleteTarget.id}`, id: deleteTarget.id },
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
      <div className="mb-1 flex w-full items-center justify-between gap-2">
        <div className="min-w-0 flex-1 md:flex-none">
          <SearchWithDropdown
            searchableField={TENANT_SEARCH_FIELDS}
            searching={list.searching}
            setSearching={list.setSearching}
            maxLength={200}
          />
        </div>
        <div className="flex shrink-0 items-center justify-end gap-1">
          <ClearFiltersButton
            count={list.activeFilterCount}
            onClick={list.clearColumnFilters}
          />
          <ExportButton
            moduleName="Tenants"
            data={tenants}
            columns={exportColumns}
          />
          {canCreateTenant && (
            <div className="hidden md:block">
              <ActionButton onClick={openCreate} title="Create tenant">
                <Plus size={14} /> Add tenant
              </ActionButton>
            </div>
          )}
        </div>
      </div>

      <DataTable
        columns={columns}
        data={tenants}
        meta={meta}
        isLoading={isTableLoading || isDeleting || isGlobalLoading}
        searchPlaceholder="Search tenants by name or code..."
      />

      {canCreateTenant && (
        <button
          type="button"
          onClick={openCreate}
          aria-label="Create tenant"
          className="fixed bottom-6 right-6 z-50 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg active:scale-90 md:hidden"
        >
          <Plus size={24} strokeWidth={2.5} />
        </button>
      )}

      <ManageTenant
        isOpen={Boolean(formTenant)}
        onClose={() => setFormTenant(null)}
        tenant={formTenant}
      />
      <TenantDetail
        isOpen={Boolean(detailTenant)}
        onClose={() => setDetailTenant(null)}
        tenant={detailTenant}
      />
      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        itemName={deleteTarget?.name || deleteTarget?.code || "this tenant"}
        isPending={isDeleting}
      />
    </div>
  );
};

export default Tenants;
