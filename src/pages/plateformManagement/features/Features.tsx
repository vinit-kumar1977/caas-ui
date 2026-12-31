import { useCallback, useEffect, useMemo, useState } from "react";
import { useOutlet } from "react-router-dom";
import { Plus } from "lucide-react";
import ActionButton from "@/components/common/ActionButton";
import ClearFiltersButton from "@/components/common/ClearFiltersButton";
import ConfirmDeleteModal from "@/components/common/ConfirmDeleteModal";
import DataTable from "@/components/common/DataTable";
import SearchWithDropdown from "@/components/common/SearchWithDropdown";
import { featureCatalogColumns } from "@/config/columns/featureCatalogColumns";
import { useCommon } from "@/context/CommonContext";
import { useDelete, useFetch } from "@/hooks/api";
import { useListQuery } from "@/hooks/filter/useListQuery";
import { usePagination } from "@/hooks/pagination/usePagination";
import { useAccess } from "@/hooks/useAccess";
import { FEATURES, HOME } from "@/routes/webRoutes";
import { notify } from "@/components/Notify";
import ManageFeature from "./ManageFeature";
import FeatureDetail from "./FeatureDetail";
import { getApiErrorMessage, getApiList, getApiPagination } from "../moduleFeatureResponse";

const FEATURE_SEARCH_FIELDS = [{ name: "name", label: "Name" }];

const Features = () => {
  const { setBreadcrumbs, isGlobalLoading } = useCommon();
  const { page, limit, handlePagination } = usePagination(10);
  const list = useListQuery(handlePagination);
  const { canModule, canPerformOnRecord } = useAccess();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingFeatureId, setEditingFeatureId] = useState(null);
  const [detailFeatureId, setDetailFeatureId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    setBreadcrumbs([
      { href: HOME, label: "Home" },
      { href: FEATURES, label: "Feature Catalogs" },
    ]);
  }, [setBreadcrumbs]);

  const {
    data: response,
    isLoading: isTableLoading,
    error: listError,
    isError: isListError,
  } = useFetch("feature-catalogs", null, {
    page,
    limit,
    ...list.params,
  });
  useEffect(() => {
    if (isListError) notify.error(getApiErrorMessage(listError, "Failed to load feature catalogs"));
  }, [isListError, listError]);
  const featureCatalogs = getApiList(response, "featureCatalogs");
  const pagination = getApiPagination(response, "featureCatalogs");
  const { mutate: deleteFeature, isPending: isDeleting } = useDelete(
    "feature-catalogs",
    "Feature catalog",
  );

  const openCreate = () => {
    setEditingFeatureId(null);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingFeatureId(null);
  };

  const handleActionClick = useCallback((actionType, rowData) => {
    if (actionType === "edit") {
      setEditingFeatureId(rowData.id);
      setIsFormOpen(true);
    } else if (actionType === "detail") {
      setDetailFeatureId(rowData.id);
    } else if (actionType === "delete") {
      setDeleteTarget(rowData);
    }
  }, []);

  const handleDeleteConfirm = () => {
    if (!deleteTarget?.id) return;
    deleteFeature(
      { endpoint: `/feature-catalogs/${deleteTarget.id}`, id: deleteTarget.id },
      { onSuccess: () => setDeleteTarget(null) },
    );
  };

  const columns = useMemo(
    () => featureCatalogColumns(handleActionClick, { canPerformOnRecord }),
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
            searchableField={FEATURE_SEARCH_FIELDS}
            searching={list.searching}
            setSearching={list.setSearching}
            maxLength={200}
          />
        </div>
        <div className="flex items-center justify-end gap-1 shrink-0">
          <ClearFiltersButton count={list.activeFilterCount} onClick={list.clearColumnFilters} />
          {canModule("feature_catalogs", "create") && (
            <div className="hidden md:block">
              <ActionButton onClick={openCreate} title="Add feature catalog">
                <Plus size={14} /> Add Feature
              </ActionButton>
            </div>
          )}
        </div>
      </div>

      <DataTable
        columns={columns}
        data={featureCatalogs}
        meta={meta}
        isLoading={isTableLoading || isDeleting || isGlobalLoading}
        isError={isListError}
      />

      <ManageFeature isOpen={isFormOpen} onClose={closeForm} featureId={editingFeatureId} />
      <FeatureDetail
        isOpen={Boolean(detailFeatureId)}
        onClose={() => setDetailFeatureId(null)}
        featureId={detailFeatureId}
      />
      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        itemName={deleteTarget?.name || "this feature catalog"}
        isPending={isDeleting}
      />
    </div>
  );
};

export default Features;
