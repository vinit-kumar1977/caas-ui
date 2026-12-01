import React, { useEffect, useState, useMemo } from 'react';
import { Plus, Filter } from 'lucide-react';
import DataTable from '@/components/common/DataTable';
import { useListQuery } from '@/hooks/filter/useListQuery';
import SearchWithDropdown from '@/components/common/SearchWithDropdown';
import ClearFiltersButton from '@/components/common/ClearFiltersButton';
import { useCommon } from '@/context/CommonContext';
import { HOME } from '@/routes/webRoutes';
import ActionButton from '@/components/common/ActionButton';
import ConfirmDeleteModal from '@/components/common/ConfirmDeleteModal';
import { useOutlet } from 'react-router-dom';
import { useFetch, useDelete, usePatch } from '@/hooks/api';
import { usePagination } from '@/hooks/pagination/usePagination';
import ManageRoleModal from './ManageRoleModal';
import useAuthSocketListner from '@/lib/useAuthSocketListner';
import { useQueryClient } from '@tanstack/react-query';
import ImportButton from '@/components/common/ImportButton';
import { useFilters } from '@/components/filter/useFilters';
import ManageRolePermissionsModal from './components/ManageRolePermissionsModal';
// import HelpPdfButton from '@/components/helpGuide/HelpPdfButton';
import { useAccess } from '@/hooks/useAccess';
import ColumnVisibilitySelector from '@/components/common/ColumnVisibilitySelector';
import { useTableColumns } from '@/hooks/useTableColumns';
import { roleColumns } from '@/config/columns/access-management/roleColumns';
import RoleDetails from './RoleDetails';

const ROLE_LOCKED_COLUMNS = ['actions']; 

const ROLE_SEARCH_FIELDS = [
  { name: 'name', label: 'Name' },
];

const Roles = () => {
  const queryClient = useQueryClient();

  const { setBreadcrumbs, openModal, closeModal, modalState, isGlobalLoading, setUpdateId } = useCommon();
  const outlet = useOutlet();

  const { isReady, canModule, canPerformOnRecord } = useAccess();
  const canRead = canModule('role', 'read');
  const canCreate = canModule('role', 'create');

  const { page, limit, handlePagination } = usePagination(10);
  const { filters, handleFilterChange } = useFilters();
  const list = useListQuery(handlePagination);

  useAuthSocketListner('data-change', (payload) => {
    const data = typeof payload === 'string' ? JSON.parse(payload) : payload;

    if (data && data.entity === 'role') {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
    }
  });

  useEffect(() => {
    setBreadcrumbs([
      { href: HOME, label: 'Home' },
      { href: '/roles', label: 'Roles' },
    ]);
  }, [setBreadcrumbs]);

  const { data: response, isLoading: isTableLoading } = useFetch('roles', null, {
    page,
    limit,
    ...list.params,
  }, { 
    placeholderData: (prev) => prev,
    enabled: isReady && canRead 
  });

  const roleData = response?.data?.roles || response?.data || [];
  const apiMeta = response?.meta || {};
  const paginationData = apiMeta.pagination || {};

  const { mutate: deleteRole, isPending: isDeleting } = useDelete('roles', 'Role', null, {
    enableCache: true,
    cacheListKey: 'roles',
    disableInvalidate: true,
  });

 const { mutateAsync: patchRole } = usePatch({
    queryKey: "roles",
    moduleName: "Roles status",
    options: {
      enableCache: true,         
      cacheListKey: "roles",    
      responseItemKey: "data"    
    }
  });

  const handleActionClick = async (actionType, rowData, value) => {
    if (actionType === 'edit') {
      setUpdateId(rowData.id);
      openModal('ROLE');
    } else if (actionType === 'delete') {
      openModal('DELETE_ROLE', rowData);
    } else if (actionType === 'detail') { 
      openModal('ROLE_DETAIL', rowData);
    }else if (actionType === 'permissions') { 
      openModal('ROLE_PERMISSIONS', rowData);
    } else if (actionType === "status") {
      await patchRole({
        endpoint: "/roles",
        id: rowData.id,
        data: { status: value },
      });
    }
  };

  const handleDeleteConfirm = () => {
    const roleId = modalState.data?.id;

    deleteRole(
      { endpoint: `/roles/${roleId}`, id: roleId },
      { onSuccess: () => closeModal() }
    );
  };

  const handleColumnFilter = (filter) => {
    if (!filter) return;
    const { columnKey, search, operator, value } = filter;

    if (columnKey === 'name') {
      handleFilterChange('search', String(search || value || '').trim());
    } else if (columnKey === 'status') {
      let next = value || '';
      if (next && ['notEquals', 'ne'].includes(operator)) {
        next = next === 'active' ? 'inactive' : 'active';
      }
      handleFilterChange('status', next);
    }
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
    onPageChange: (newPage) => handlePagination(newPage, null),
    onLimitChange: (newLimit) => handlePagination(null, newLimit),
    ...list.tableMeta,
  };

  const isDeleteModalOpen = modalState.isOpen && modalState.type === 'DELETE_ROLE';

  const staticColumns = useMemo(
    () => roleColumns(handleActionClick, { canPerformOnRecord }),
    [canPerformOnRecord]
  );

  const {
    columns: visibleColumns,
    allColumns,
    toggleColumn,
    resetToDefault,
    selectAll,
    deselectAll,
    moveColumn,
    customFields,
    fieldActiveStatus,
    toggleFieldStatus,
  } = useTableColumns({
    tableKey: 'roles',
    formKey: 'role',
    staticColumns,
    lockedColumns: ROLE_LOCKED_COLUMNS,
  });

  if (outlet) return outlet;

  if (!isReady) return <div className="px-5 pt-5 text-sm text-muted-foreground flex items-center gap-2"><div className="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin"></div> Loading access permissions...</div>;
  if (!canRead) return <div className="px-5 pt-5 text-sm font-medium text-destructive">Permission denied. You don't have access to view roles.</div>;

  return (
    <div className="max-w-full px-3 pt-1 relative h-full">
      <div className="flex flex-row items-center justify-between mb-1 gap-1 w-full">

        <div className="flex-1 min-w-0 md:flex-none">
          <SearchWithDropdown
            searchableField={ROLE_SEARCH_FIELDS}
            searching={list.searching}
            setSearching={list.setSearching}
          />
        </div>

        <div className="flex items-center justify-end gap-1 shrink-0">
          <ClearFiltersButton count={list.activeFilterCount} onClick={list.clearColumnFilters} />

          {/* <HelpPdfButton /> */}
          {canCreate && (
            <div className="hidden md:block">
              <ActionButton onClick={() => openModal('ROLE')}>
                <Plus size={14} /> Add Role
              </ActionButton>
            </div>
          )}

          <button className="bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 px-2 py-1.5 rounded shadow-sm transition-all shrink-0">
            <Filter size={14} />
          </button>

          <ColumnVisibilitySelector
            formKey="role"
            allColumns={allColumns}
            toggleColumn={toggleColumn}
            resetToDefault={resetToDefault}
            selectAll={selectAll}
            deselectAll={deselectAll}
            moveColumn={moveColumn}
            customFields={customFields}
            fieldActiveStatus={fieldActiveStatus}
            toggleFieldStatus={toggleFieldStatus}
          />
          <ImportButton moduleName="Roles" endpoint="roles" queryKey="roles" />
        </div>
      </div>

      <div>
        <DataTable
          columns={visibleColumns}
          data={roleData}
          meta={meta}
          isLoading={isTableLoading || isDeleting || isGlobalLoading}
          searchPlaceholder="Search roles..."
        />
      </div>

      {canCreate && (
        <button
          onClick={() => openModal('ROLE')}
          className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.3)] z-50 active:scale-90 transition-transform"
        >
          <Plus size={24} strokeWidth={2.5} />
        </button>
      )}

      <ManageRoleModal />
      <ManageRolePermissionsModal /> 

      <ConfirmDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={closeModal}
        onConfirm={handleDeleteConfirm}
        itemName={modalState.data?.name || 'this role'}
        isPending={isDeleting}
      />

      <RoleDetails 
        isOpen={modalState.isOpen && modalState.type === 'ROLE_DETAIL'}
        onClose={closeModal}
        id={modalState.data?.id}
      />
    </div>
  );
};

export default Roles;