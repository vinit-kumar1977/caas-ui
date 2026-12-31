import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import DataTable from "@/components/common/DataTable";
import SearchWithDropdown from "@/components/common/SearchWithDropdown";
import ClearFiltersButton from "@/components/common/ClearFiltersButton";
import ConfirmDeleteModal from "@/components/common/ConfirmDeleteModal";
import Button from "@/components/common/Button";
import { notify } from "@/components/Notify";
import { useCommon } from "@/context/CommonContext";
import { useDelete, useFetch } from "@/hooks/api";
import { useListQuery } from "@/hooks/filter/useListQuery";
import { usePagination } from "@/hooks/pagination/usePagination";
import { useAccess } from "@/hooks/useAccess";
import { userManagementColumns } from "@/config/columns/userManagementColumns";
import { getApiErrorMessage, getApiList, getApiPagination } from "../plateformManagement/moduleFeatureResponse";
import { HOME, USER } from "@/routes/webRoutes";
import ManageUser from "./ManageUser";
import UserDetail from "./UserDetail";

const SEARCH_FIELDS = [
  { name: "name", label: "Name" },
  { name: "email", label: "Email" },
];

const Users = () => {
  const { isSuperAdmin, isReady } = useAccess();
  const { setBreadcrumbs, isGlobalLoading } = useCommon();
  const { page, limit, handlePagination } = usePagination(10);
  const list = useListQuery(handlePagination);
  const [formUserId, setFormUserId] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [detailUserId, setDetailUserId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const {
    data: response,
    isLoading,
    error,
    isError,
  } = useFetch(
    "users",
    null,
    { page, limit, ...list.params },
    { enabled: isReady && isSuperAdmin },
  );
  const { mutate: deleteUser, isPending: isDeleting } = useDelete("users", "User");

  useEffect(() => {
    setBreadcrumbs([
      { href: HOME, label: "Home" },
      { href: USER, label: "Users" },
    ]);
  }, [setBreadcrumbs]);

  useEffect(() => {
    if (isError) {
      notify.error(getApiErrorMessage(error, "Failed to load users"));
    }
  }, [isError, error]);

  const users = getApiList(response, "users");
  const pagination = getApiPagination(response, "users");
  const handleAction = useCallback((action, row) => {
    if (action === "edit") setFormUserId(row.id);
    if (action === "detail") setDetailUserId(row.id);
    if (action === "delete") setDeleteTarget(row);
  }, []);
  const columns = useMemo(() => userManagementColumns(handleAction), [handleAction]);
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

  if (!isReady) return null;

  if (!isSuperAdmin) {
    return (
      <div role="alert" className="m-4 rounded-lg border border-destructive/30 p-4 text-sm text-destructive">
        Superuser access is required to manage users.
      </div>
    );
  }

  return (
    <div className="relative h-full max-w-full px-3 pt-1">
      <div className="mb-2 flex items-center justify-between gap-2">
        <SearchWithDropdown
          searchableField={SEARCH_FIELDS}
          searching={list.searching}
          setSearching={list.setSearching}
          maxLength={200}
        />
        <div className="flex items-center gap-2">
          <ClearFiltersButton count={list.activeFilterCount} onClick={list.clearColumnFilters} />
          <Button onClick={() => setIsCreating(true)}>
            <Plus size={14} /> Add user
          </Button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={users}
        meta={meta}
        isLoading={isLoading || isDeleting || isGlobalLoading}
        searchPlaceholder="Search users by name or email..."
      />

      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget?.id) return;
          deleteUser(
            { endpoint: `/users/${deleteTarget.id}`, id: deleteTarget.id },
            { onSuccess: () => setDeleteTarget(null) },
          );
        }}
        itemName={deleteTarget?.name || deleteTarget?.email || "this user"}
        isPending={isDeleting}
      />

      <ManageUser
        isOpen={isCreating || Boolean(formUserId)}
        onClose={() => {
          setIsCreating(false);
          setFormUserId(null);
        }}
        userId={formUserId}
      />
      <UserDetail
        isOpen={Boolean(detailUserId)}
        onClose={() => setDetailUserId(null)}
        userId={detailUserId}
      />
    </div>
  );
};

export default Users;
