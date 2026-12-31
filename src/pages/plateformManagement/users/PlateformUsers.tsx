import { useCallback, useEffect, useMemo, useState } from 'react';
import { MailPlus, Plus } from 'lucide-react';
import DataTable from '@/components/common/DataTable';
import { useListQuery } from '@/hooks/filter/useListQuery';
import SearchWithDropdown from '@/components/common/SearchWithDropdown';
import ClearFiltersButton from '@/components/common/ClearFiltersButton';
import { useCommon } from '@/context/CommonContext';
import { HOME, PLATFORM_USERS } from '@/routes/webRoutes';
import ExportButton from '@/components/common/ExportButton';
import { deriveExportColumns } from '@/services/exportService';
import ConfirmDeleteModal from '@/components/common/ConfirmDeleteModal';
import { useFetch, useDelete } from '@/hooks/api';
import { useOutlet } from 'react-router-dom';
import { usePagination } from '@/hooks/pagination/usePagination';
import { useAccess } from '@/hooks/useAccess';
import Button from '@/components/common/Button';
import { notify } from '@/components/Notify';
import { platformUserColumns } from '@/config/columns/platformUserColumns';
import { getApiErrorMessage, getApiList, getApiPagination } from '../moduleFeatureResponse';
import ManagePlateformUser from './ManagePlateformUser';
import ManagePlatformUserOverrides from './ManagePlatformUserOverrides';
import PlateformUserDetail from './PlateformUserDetail';
import ManageSuperUserInvitation from './ManageSuperUserInvitation';

const USER_SEARCH_FIELDS = [
  { name: 'name', label: 'Name' },
  { name: 'email', label: 'Email' },
];

const PlateformUsers = () => {
  const { setBreadcrumbs, isGlobalLoading } = useCommon();
  const { page, limit, handlePagination } = usePagination(10);

  const list = useListQuery(handlePagination);
  const { canModule, canPerformOnRecord, isSuperAdmin, user } = useAccess();
  const canManageUsers = isSuperAdmin || Boolean(user?.isPlatformUser);
  const [formUser, setFormUser] = useState(null);
  const [detailUser, setDetailUser] = useState(null);
  const [overrideUser, setOverrideUser] = useState(null);
  const [isInvitationOpen, setIsInvitationOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    setBreadcrumbs([
      { href: HOME, label: "Home" },
      { href: PLATFORM_USERS || '/platform-users', label: "Platform Users" }
    ]);
  }, [setBreadcrumbs]);
  const {
    data: response,
    isLoading: isTableLoading,
    error: listError,
    isError: isListError,
  } = useFetch(
    'platform/users',
    null,
    {
      page,
      limit,
      ...list.params,
    },
  );
  useEffect(() => {
    if (isListError) notify.error(getApiErrorMessage(listError, "Failed to load platform users"));
  }, [isListError, listError]);

  const users = getApiList(response, "users");
  const paginationData = getApiPagination(response, "users");
  const { mutate: deleteUser, isPending: isDeleting } = useDelete("platform/users", "Platform user");
  const handleActionClick = useCallback((actionType, rowData) => {
    if (actionType === 'edit') setFormUser(rowData);
    else if (actionType === 'detail') setDetailUser(rowData);
    else if (actionType === 'delete') setDeleteTarget(rowData);
  }, []);
  const canPerformUserAction = useCallback(
    (resource, action, record) =>
      canManageUsers || canPerformOnRecord(resource, action, record),
    [canManageUsers, canPerformOnRecord],
  );

  const handleDeleteConfirm = () => {
    if (!deleteTarget?.id) return;
    deleteUser(
      {
        endpoint: `/platform/users/${deleteTarget.id}`,
        id: deleteTarget.id,
      },
      {
        onSuccess: () => setDeleteTarget(null),
      }
    );
  };
  const handleCreate = () => setFormUser({ mode: "create" });
  const userColumn = useMemo(
    () => platformUserColumns(
      handleActionClick,
      setOverrideUser,
      { canPerformOnRecord: canPerformUserAction, isSuperAdmin },
    ),
    [handleActionClick, canPerformUserAction, isSuperAdmin],
  );
  const userExportColumns = useMemo(() => deriveExportColumns(userColumn), [userColumn]);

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

  const outlet = useOutlet();
  if (outlet) return outlet;
  return (
    <div className="max-w-full px-3 pt-1 relative h-full">
      <div className="flex flex-row items-center justify-between gap-2 mb-1 w-full">

        <div className="flex-1 min-w-0 md:flex-none">
          <SearchWithDropdown
            searchableField={USER_SEARCH_FIELDS}
            searching={list.searching}
            setSearching={list.setSearching}
            maxLength={200}
          />
        </div>

        <div className="flex items-center justify-end gap-1 shrink-0">
          <ClearFiltersButton count={list.activeFilterCount} onClick={list.clearColumnFilters} />
          <div className="hidden md:block">
            <Button
              onClick={handleCreate}
              disabled={!(canManageUsers || canModule("platform_users", "create"))}
            >
              <Plus size={14} /> Add platform user
            </Button>
            {isSuperAdmin && (
              <Button variant="outline" onClick={() => setIsInvitationOpen(true)}>
                <MailPlus size={14} /> Invite superuser
              </Button>
            )}
          </div>
          <ExportButton
            moduleName="Platform users"
            data={users}
            columns={userExportColumns}
          />
        </div>
      </div>

      <div>
        <DataTable
          columns={userColumn}
          data={users}
          meta={meta}
          isLoading={isTableLoading || isDeleting || isGlobalLoading}
          searchPlaceholder="Search platform users by name or email..."
        />
      </div>

      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        itemName={deleteTarget?.name || deleteTarget?.email || "this platform user"}
        isPending={isDeleting}
      />

      <button
        type="button"
        onClick={handleCreate}
        aria-label="Add platform user"
        disabled={!(canManageUsers || canModule("platform_users", "create"))}
        className="fixed bottom-6 right-6 z-50 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg active:scale-90 disabled:hidden md:hidden"
      >
        <Plus size={24} strokeWidth={2.5} />
      </button>
      <ManagePlateformUser
        isOpen={Boolean(formUser)}
        onClose={() => setFormUser(null)}
        userId={formUser?.mode === "create" ? null : formUser?.id}
      />
      <ManageSuperUserInvitation
        isOpen={isInvitationOpen}
        onClose={() => setIsInvitationOpen(false)}
      />
      <PlateformUserDetail
        isOpen={Boolean(detailUser)}
        onClose={() => setDetailUser(null)}
        userId={detailUser?.id}
      />
      {overrideUser && (
        <ManagePlatformUserOverrides
          key={overrideUser.id}
          isOpen
          onClose={() => setOverrideUser(null)}
          user={overrideUser}
        />
      )}
    </div>
  );
};
export default PlateformUsers;