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
import { productColumns } from "@/config/columns/productColumns";
import { useCommon } from "@/context/CommonContext";
import { useDelete, useFetch } from "@/hooks/api";
import { useListQuery } from "@/hooks/filter/useListQuery";
import { usePagination } from "@/hooks/pagination/usePagination";
import { useAccess } from "@/hooks/useAccess";
import { deriveExportColumns } from "@/services/exportService";
import { HOME, PRODUCTS } from "@/routes/webRoutes";
import { getApiErrorMessage, getApiList, getApiPagination } from "../moduleFeatureResponse";
import ManageProduct from "./ManageProduct";
import ManageProductModules from "./ManageProductModules";
import ProductDetail from "./ProductDetail";

const PRODUCT_SEARCH_FIELDS = [
  { name: "name", label: "Name" },
  { name: "code", label: "Code" },
];

const Products = () => {
  const { setBreadcrumbs, isGlobalLoading } = useCommon();
  const { page, limit, handlePagination } = usePagination(10);
  const list = useListQuery(handlePagination);
  const { canModule, canPerformOnRecord } = useAccess();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [mappingProduct, setMappingProduct] = useState(null);
  const [detailProduct, setDetailProduct] = useState(null);

  useEffect(() => {
    setBreadcrumbs([
      { href: HOME, label: "Home" },
      { href: PRODUCTS, label: "Products" },
    ]);
  }, [setBreadcrumbs]);

  const {
    data: response,
    isLoading: isTableLoading,
    error: listError,
    isError: isListError,
  } = useFetch("products", null, { page, limit, ...list.params });
  useEffect(() => {
    if (isListError) notify.error(getApiErrorMessage(listError, "Failed to load products"));
  }, [isListError, listError]);

  const products = getApiList(response, "products");
  const pagination = getApiPagination(response, "products");
  const { mutate: deleteProduct, isPending: isDeleting } = useDelete("products", "Product");
  const openCreate = () => {
    setEditingProductId(null);
    setIsFormOpen(true);
  };
  const closeForm = () => {
    setIsFormOpen(false);
    setEditingProductId(null);
  };

  const handleAction = useCallback((actionType, product) => {
    if (actionType === "edit") {
      setEditingProductId(product.id);
      setIsFormOpen(true);
    } else if (actionType === "delete") {
      setDeleteTarget(product);
    } else if (actionType === "detail") {
      setDetailProduct(product);
    } else if (actionType === "modules") {
      setDetailProduct(null);
      setMappingProduct(product);
    }
  }, []);

  const columns = useMemo(
    () => productColumns(handleAction, { canPerformOnRecord }),
    [handleAction, canPerformOnRecord],
  );
  const exportColumns = useMemo(() => deriveExportColumns(columns), [columns]);

  const handleDeleteConfirm = () => {
    if (!deleteTarget?.id) return;
    deleteProduct(
      { endpoint: `/products/${deleteTarget.id}`, id: deleteTarget.id },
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
            searchableField={PRODUCT_SEARCH_FIELDS}
            searching={list.searching}
            setSearching={list.setSearching}
            maxLength={200}
          />
        </div>
        <div className="flex shrink-0 items-center justify-end gap-1">
          <ClearFiltersButton count={list.activeFilterCount} onClick={list.clearColumnFilters} />
          {canModule("products", "create") && (
            <div className="hidden md:block">
              <ActionButton onClick={openCreate} title="Add product">
                <Plus size={14} /> Add Product
              </ActionButton>
            </div>
          )}
          <ExportButton moduleName="Products" data={products} columns={exportColumns} />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={products}
        meta={meta}
        isLoading={isTableLoading || isDeleting || isGlobalLoading}
        searchPlaceholder="Search products by name or code..."
      />

      {canModule("products", "create") && (
        <button
          type="button"
          onClick={openCreate}
          aria-label="Add product"
          className="fixed bottom-6 right-6 z-50 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform active:scale-90 md:hidden"
        >
          <Plus size={24} strokeWidth={2.5} />
        </button>
      )}

      <ManageProduct isOpen={isFormOpen} onClose={closeForm} productId={editingProductId} />
      <ManageProductModules
        key={mappingProduct?.id || "no-product-map"}
        isOpen={Boolean(mappingProduct)}
        onClose={() => setMappingProduct(null)}
        product={mappingProduct}
      />
      <ProductDetail
        isOpen={Boolean(detailProduct)}
        onClose={() => setDetailProduct(null)}
        productId={detailProduct?.id}
      />
      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        itemName={deleteTarget?.name || deleteTarget?.code || "this product"}
        isPending={isDeleting}
      />
    </div>
  );
};

export default Products;
