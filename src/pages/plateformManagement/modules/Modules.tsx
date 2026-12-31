import { useCallback, useEffect, useMemo, useState } from "react";
import { useOutlet } from "react-router-dom";
import { Plus } from "lucide-react";
import ActionButton from "@/components/common/ActionButton";
import ClearFiltersButton from "@/components/common/ClearFiltersButton";
import ConfirmDeleteModal from "@/components/common/ConfirmDeleteModal";
import DataTable from "@/components/common/DataTable";
import SearchWithDropdown from "@/components/common/SearchWithDropdown";
import { moduleColumns } from "@/config/columns/moduleColumns";
import { useCommon } from "@/context/CommonContext";
import { useDelete, useFetch, useUpdate } from "@/hooks/api";
import { useListQuery } from "@/hooks/filter/useListQuery";
import { usePagination } from "@/hooks/pagination/usePagination";
import { useAccess } from "@/hooks/useAccess";
import { HOME, MODULES } from "@/routes/webRoutes";
import { notify } from "@/components/Notify";
import ManageModule from "./ManageModule";
import ManageModuleFeatures from "./ManageModuleFeatures";
import ModuleDetail from "./ModuleDetail";
import { getApiErrorMessage, getApiList, getApiPagination } from "../moduleFeatureResponse";

const MODULE_SEARCH_FIELDS = [{ name: "name", label: "Name" }];

const Modules = () => {
  const { setBreadcrumbs, isGlobalLoading } = useCommon();
  const { page, limit, handlePagination } = usePagination(10);
  const list = useListQuery(handlePagination);
  const { canModule, canPerformOnRecord } = useAccess();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingModuleId, setEditingModuleId] = useState(null);
  const [detailModuleId, setDetailModuleId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [featuresModule, setFeaturesModule] = useState(null);

  useEffect(() => {
    setBreadcrumbs([
      { href: HOME, label: "Home" },
      { href: MODULES, label: "Modules" },
    ]);
  }, [setBreadcrumbs]);

  const {
    data: response,
    isLoading: isTableLoading,
    error: listError,
    isError: isListError,
  } = useFetch("modules", null, {
    page,
    limit,
    ...list.params,
  });
  useEffect(() => {
    if (isListError) notify.error(getApiErrorMessage(listError, "Failed to load modules"));
  }, [isListError, listError]);
  const modules = getApiList(response, "modules");
  const pagination = getApiPagination(response, "modules");

  const { mutate: deleteModule, isPending: isDeleting } = useDelete("modules", "Module");
  const { mutate: updateModule, isPending: isUpdating } = useUpdate({
    endpoint: "/modules",
    queryKey: "modules",
    moduleName: "Module",
  });

  const openCreate = () => {
    setEditingModuleId(null);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingModuleId(null);
  };

  const handleActionClick = useCallback((actionType, rowData, nextValue) => {
    if (actionType === "edit") {
      setEditingModuleId(rowData.id);
      setIsFormOpen(true);
    } else if (actionType === "delete") {
      setDeleteTarget(rowData);
    } else if (actionType === "detail") {
      setDetailModuleId(rowData.id);
    } else if (actionType === "features") {
      setDetailModuleId(null);
      setFeaturesModule(rowData);
    } else if (actionType === "status") {
      updateModule({
        endpoint: `/modules/${rowData.id}`,
        body: { status: nextValue },
      });
    }
  }, [updateModule]);

  const handleDeleteConfirm = () => {
    if (!deleteTarget?.id) return;
    deleteModule(
      { endpoint: `/modules/${deleteTarget.id}`, id: deleteTarget.id },
      { onSuccess: () => setDeleteTarget(null) },
    );
  };

  const columns = useMemo(
    () => moduleColumns(handleActionClick, { canPerformOnRecord }),
    [handleActionClick, canPerformOnRecord],
  );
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
    <div className="max-w-full px-3 pt-1 relative h-full">
      <div className="flex flex-row items-center justify-between gap-2 mb-1 w-full">
        <div className="flex-1 min-w-0 md:flex-none">
          <SearchWithDropdown
            searchableField={MODULE_SEARCH_FIELDS}
            searching={list.searching}
            setSearching={list.setSearching}
            maxLength={200}
          />
        </div>
        <div className="flex items-center justify-end gap-1 shrink-0">
          <ClearFiltersButton count={list.activeFilterCount} onClick={list.clearColumnFilters} />
          {canModule("modules", "create") && (
            <div className="hidden md:block">
              <ActionButton onClick={openCreate} title="Add module">
                <Plus size={14} /> Add Module
              </ActionButton>
            </div>
          )}
        </div>
      </div>

      <DataTable
        columns={columns}
        data={modules}
        meta={meta}
        isLoading={isTableLoading || isDeleting || isUpdating || isGlobalLoading}
      />

      <ManageModule isOpen={isFormOpen} onClose={closeForm} moduleId={editingModuleId} />
      <ModuleDetail
        isOpen={Boolean(detailModuleId)}
        onClose={() => setDetailModuleId(null)}
        moduleId={detailModuleId}
      />
      <ManageModuleFeatures
        key={`${featuresModule?.id || "none"}-${featuresModule ? "open" : "closed"}`}
        isOpen={Boolean(featuresModule)}
        onClose={() => setFeaturesModule(null)}
        module={featuresModule}
      />
      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        itemName={deleteTarget?.name || "this module"}
        isPending={isDeleting}
      />
    </div>
  );
};

export default Modules;
