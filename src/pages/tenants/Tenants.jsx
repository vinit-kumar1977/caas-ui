import React, { useCallback, useEffect, useMemo } from 'react';
import { Plus } from 'lucide-react';
import DataTable from '@/components/common/DataTable';
import { useListQuery } from '@/hooks/filter/useListQuery';
import SearchWithDropdown from '@/components/common/SearchWithDropdown';
import ClearFiltersButton from '@/components/common/ClearFiltersButton';
import { useCommon } from '@/context/CommonContext';
import { HOME, TENANTS } from '@/routes/webRoutes';
import ActionButton from '@/components/common/ActionButton';
import ExportButton from '@/components/common/ExportButton';
import { deriveExportColumns } from '@/services/exportService';
import ConfirmDeleteModal from '@/components/common/ConfirmDeleteModal';
import { useFetch, useDelete } from '@/hooks/api';
import { useOutlet } from 'react-router-dom';
import { usePagination } from '@/hooks/pagination/usePagination';
import ImportButton from '@/components/common/ImportButton';
import PasswordManagement from './TenantPassword';
import TenantDetail from './TenantDetail';
import { tenantColumns } from '@/config/columns/core-module/tenantColumns';
import TenantSetting from './TenantSetting';
// import HelpPdfButton from '@/components/helpGuide/HelpPdfButton';
import { useAccess } from '@/hooks/useAccess';
const TENANT_SEARCH_FIELDS = [
  { name: 'name', label: 'Name' },
  { name: 'email', label: 'Email' },
];

const Tenants = () => {
  const { setBreadcrumbs, openModal, closeModal, modalState, isGlobalLoading, setUpdateId } = useCommon();
  const { page, limit, handlePagination } = usePagination(10);

  const list = useListQuery(handlePagination);
  const { isReady, canModule, canPerformOnRecord } = useAccess();

  useEffect(() => {
    setBreadcrumbs([
      { href: HOME, label: "Home" },
      { href: TENANTS || '/tenants', label: "Tenants" }
    ]);
  }, [setBreadcrumbs]);
  const { data: response, isLoading: isTableLoading } = useFetch(
    'tenants',
    null,
    {
      page,
      limit,
      ...list.params,
    }
  );
  const tenantData = Array.isArray(response?.data?.tenants)
    ? response.data.tenants
    : Array.isArray(response?.data)
      ? response.data
      : [];
  const apiMeta = response?.meta || {};
  const paginationData = apiMeta.pagination || {};
  const { mutate: deleteTenant, isPending: isDeleting } = useDelete(
    'tenants',
    'Tenant',
    null,
    {
      enableCache: true,
      cacheListKey: 'tenants',
      disableInvalidate: true
    }
  );
  const handleActionClick = useCallback((actionType, rowData) => {
    if (actionType === 'edit') {
      setUpdateId(rowData.id);
      openModal('TENANT');
    }else if (actionType === 'password') {
      openModal('TENANT_PASSWORD', rowData);
    }else if (actionType === 'detail') {
      openModal('TENANT_DETAILS', rowData);
    }else if (actionType === 'delete') {
      openModal('DELETE_TENANT', rowData);
    }else if (actionType === 'setting') {
      openModal('TENANT_SETTING', rowData);
    }
  }, [setUpdateId, openModal]);
  const handleDeleteConfirm = () => {
    const tenantId = modalState.data?.id;
    deleteTenant(
      {
        endpoint: `/tenants/${tenantId}`,
        id: tenantId
      },
      {
        onSuccess: () => closeModal()
      }
    );
  };
  const meta = {
    pagination: {
      currentPage: paginationData.currentPage || page,
      perPage: paginationData.perPage || limit,
      totalRecord: paginationData.totalRecord || 0,
      totalPage: paginationData.totalPage || 1,
      nextPage: paginationData.nextPage || false,
      prevPage: paginationData.prevPage || false,
    },
    ...list.tableMeta,
    onPageChange: (newPage) => handlePagination(newPage, null),
    onLimitChange: (newLimit) => handlePagination(null, newLimit),
  };
  const isDeleteModalOpen = modalState.isOpen && modalState.type === 'DELETE_TENANT';
  const tenantColumn = useMemo(() => tenantColumns(handleActionClick, { canPerformOnRecord }), [handleActionClick, canPerformOnRecord]);
  const tenantExportColumns = useMemo(() => deriveExportColumns(tenantColumn), [tenantColumn]);
  const outlet = useOutlet();
  if (outlet) return outlet;
  return (
    <div className="max-w-full px-3 pt-1 relative h-full">
      <div className="flex flex-row items-center justify-between gap-2 mb-1 w-full">

        <div className="flex-1 min-w-0 md:flex-none">
          <SearchWithDropdown
            searchableField={TENANT_SEARCH_FIELDS}
            searching={list.searching}
            setSearching={list.setSearching}
          />
        </div>

        <div className="flex items-center justify-end gap-1 shrink-0">
          <ClearFiltersButton count={list.activeFilterCount} onClick={list.clearColumnFilters} />

          {/* <HelpPdfButton /> */}
          <div className="hidden md:block">
            <ActionButton onClick={() => openModal('TENANT')}>
              <Plus size={14} /> Add Tenant
            </ActionButton>
          </div>

          <ImportButton moduleName="Tenants" endpoint="tenants" queryKey="tenants" />

          <ExportButton
            moduleName="Tenants"
            data={tenantData}
            columns={tenantExportColumns}
          />
        </div>
      </div>

      <div>
        <DataTable
          columns={tenantColumn}
          data={tenantData}
          meta={meta}
          isLoading={isTableLoading || isDeleting || isGlobalLoading}
        />
      </div>

      <ConfirmDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={closeModal}
        onConfirm={handleDeleteConfirm}
        itemName={modalState.data?.name || "this tenant"}
        isPending={isDeleting}
      />

      {/* {!settingsTenant && !modalState.isOpen && ( */}
        <button
          onClick={() => openModal('TENANT')}
          className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.3)] z-50 active:scale-90 transition-transform"
        >
          <Plus size={24} strokeWidth={2.5} />
        </button>
      {/* )} */}

      <PasswordManagement
        isOpen={modalState.isOpen && modalState.type === 'TENANT_PASSWORD'}
        onClose={closeModal}
        data={modalState.data}
      />
      <TenantDetail 
        isOpen={modalState.isOpen && modalState.type === 'TENANT_DETAILS'}
        onClose={closeModal}
        id={modalState.data?.id}
      />
      <TenantSetting 
        isOpen={modalState.isOpen && modalState.type === 'TENANT_SETTING'}
        onClose={closeModal}
        data={modalState.data}
      />
    </div>
  );
};
export default Tenants;