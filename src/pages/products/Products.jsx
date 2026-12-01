import React, { useEffect } from "react";
import { Plus } from "lucide-react";
import DataTable from "@/components/common/DataTable";
import { useCommon } from "@/context/CommonContext";
import { HOME, PRODUCTS } from "@/routes/webRoutes";
import ActionButton from "@/components/common/ActionButton";
import ExportButton from "@/components/common/ExportButton";
import ImportButton from "@/components/common/ImportButton";
import { deriveExportColumns } from "@/services/exportService";
import { useDelete, useFetch, usePatch } from "@/hooks/api";
import ConfirmDeleteModal from "@/components/common/ConfirmDeleteModal";
import { useOutlet } from "react-router-dom";
import { usePagination } from "@/hooks/pagination/usePagination";
import { useListQuery } from "@/hooks/filter/useListQuery";
import SearchWithDropdown from "@/components/common/SearchWithDropdown";
import ClearFiltersButton from "@/components/common/ClearFiltersButton";
import ProductDetail from "./ProductDetail";
import { productColumns } from "@/config/columns/core-module/productColumns";
// import HelpPdfButton from '@/components/helpGuide/HelpPdfButton';
import { useAccess } from "@/hooks/useAccess";

const PRODUCT_SEARCH_FIELDS = [
  { name: 'name', label: 'Name' },
  { name: 'code', label: 'Code' },
];

const Products = () => {
  const {
    setBreadcrumbs,
    openModal,
    closeModal,
    modalState,
    isGlobalLoading,
    setUpdateId,
  } = useCommon();
  const outlet = useOutlet();

  const { page, limit, handlePagination } = usePagination(10);
  const list = useListQuery(handlePagination);
  const { isReady, canModule, canPerformOnRecord } = useAccess();

  useEffect(() => {
    setBreadcrumbs([
      { href: HOME, label: "Home" },
      { href: PRODUCTS || "/products", label: "Products" },
    ]);
  }, [setBreadcrumbs]);

  const { data: response, isLoading: isTableLoading } = useFetch(
    "products",
    null,
    { page, limit, ...list.params },
  );

  const productData = response?.data?.products || [];
  const apiMeta = response?.meta || {};
  const paginationData = apiMeta.pagination || {};

  const { mutate: deleteProduct, isPending: isDeleting } = useDelete(
    "products",
    "Product",
    null,
    {
      enableCache: true,
      cacheListKey: "products",
      disableInvalidate: true,
    },
  );
  const { mutateAsync: patchProduct } = usePatch({
    queryKey: "products",
    moduleName: "Product status",
  });

  const handleAction = async (actionType, rowData, value) => {
    if (actionType === "edit") {
      setUpdateId(rowData.id);
      openModal("PRODUCT");
    } else if (actionType === "delete") {
      openModal("DELETE_PRODUCT", rowData);
    } else if (actionType === 'detail') {
      openModal('PRODUCT_DETAILS', rowData);
    } else if (actionType === "status") {
      await patchProduct({
        endpoint: "/products",
        id: rowData.id,
        data: { status: value },
      });
    }
  };

  const handleDeleteConfirm = () => {
    const productId = modalState.data?.id;

    deleteProduct(
      {
        endpoint: `/products/${productId}`,
        id: productId,
      },
      {
        onSuccess: () => {
          closeModal();
        },
      },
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
    onPageChange: (newPage) => handlePagination(newPage, null),
    onLimitChange: (newLimit) => handlePagination(null, newLimit),
    ...list.tableMeta,
  };

  const isDeleteModalOpen =
    modalState.isOpen && modalState.type === "DELETE_PRODUCT";
  const productColumn = productColumns(handleAction, { canPerformOnRecord })
  const productExportColumns = deriveExportColumns(productColumn);

  if (outlet) return outlet;

  return (
    <div className="max-w-full px-3 pt-1 relative h-full">
      <div className="flex flex-row items-center justify-between gap-2 mb-1 w-full">

        <div className="flex-1 min-w-0 md:flex-none">
          <SearchWithDropdown
            searchableField={PRODUCT_SEARCH_FIELDS}
            searching={list.searching}
            setSearching={list.setSearching}
          />
        </div>

        <div className="flex items-center justify-end gap-1 shrink-0">
          <ClearFiltersButton count={list.activeFilterCount} onClick={list.clearColumnFilters} />

          {/* <HelpPdfButton /> */}
          <div className="hidden md:block">
            <ActionButton onClick={() => openModal("PRODUCT")}>
              <Plus size={14} /> Add Product
            </ActionButton>
          </div>

          <ImportButton moduleName="Products" endpoint="products" queryKey="products" />

          <ExportButton
            moduleName="Products"
            data={productData}
            columns={productExportColumns}
          />
        </div>
      </div>

      <div>
        <DataTable
          columns={productColumn}
          data={productData}
          meta={meta}
          isLoading={isTableLoading || isDeleting || isGlobalLoading}
          searchPlaceholder="Search products by name or code..."
        />
      </div>

      <ConfirmDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={closeModal}
        onConfirm={handleDeleteConfirm}
        itemName={
          modalState.data?.name || modalState.data?.code || "this product"
        }
        isPending={isDeleting}
      />

      <ProductDetail
        isOpen={modalState.isOpen && modalState.type === 'PRODUCT_DETAILS'}
        onClose={closeModal}
        id={modalState.data?.id}
      />

      <button
        onClick={() => openModal('PRODUCT')}
        className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.3)] z-50 active:scale-90 transition-transform"
      >
        <Plus size={24} strokeWidth={2.5} />
      </button>

    </div>
  );
};

export default Products;