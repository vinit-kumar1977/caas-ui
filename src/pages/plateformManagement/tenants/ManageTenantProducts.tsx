import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Search } from "lucide-react";
import Offcanvas from "@/components/common/Offcanvas";
import { notify } from "@/components/Notify";
import { tenantProductMappingSchema } from "@/config/schemas/tenantProductMappingSchemas";
import { useFetch, useUpdate } from "@/hooks/api";
import {
  getApiErrorMessage,
  getApiList,
  getApiPagination,
} from "../moduleFeatureResponse";

const ManageTenantProducts = ({
  isOpen,
  onClose,
  tenant,
  canManage,
  hasActiveContext,
}) => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [selection, setSelection] = useState(null);
  const closePanel = () => {
    setSelection(null);
    onClose();
  };
  const tenantIsActive = tenant?.status === "active";
  const canLoadAssignments = Boolean(
    isOpen && tenant?.id && hasActiveContext && tenantIsActive,
  );
  const productParams = {
    page,
    limit: 50,
    ...(search.trim() ? { search: search.trim(), searchField: "name" } : {}),
  };
  const tenantProductsKey = `tenants/${tenant?.id}/products`;
  const {
    data: productsResponse,
    isLoading: isLoadingProducts,
    isFetching: isFetchingProducts,
    error: productsError,
    isError: isProductsError,
  } = useFetch("products/list", null, productParams, {
    enabled: canLoadAssignments,
    placeholderData: (previous) => previous,
  });
  const {
    data: assignmentResponse,
    isLoading: isLoadingAssignments,
    isFetching: isFetchingAssignments,
    error: assignmentError,
    isError: isAssignmentError,
  } = useFetch(
    tenantProductsKey,
    null,
    {},
    { enabled: canLoadAssignments, staleTime: 0 },
  );

  useEffect(() => {
    if (isProductsError)
      notify.error(
        getApiErrorMessage(productsError, "Failed to load active products"),
      );
  }, [isProductsError, productsError]);
  useEffect(() => {
    if (isAssignmentError)
      notify.error(
        getApiErrorMessage(
          assignmentError,
          "Failed to load tenant product mappings",
        ),
      );
  }, [isAssignmentError, assignmentError]);

  const products = getApiList(productsResponse, "products");
  const assignments = getApiList(assignmentResponse, "tenantProducts");
  const activeAssignments = useMemo(
    () => assignments.filter((assignment) => assignment.status === "active"),
    [assignments],
  );
  const assignedIds = useMemo(
    () =>
      activeAssignments
        .map(
          (assignment) =>
            assignment.productId ||
            assignment.product_id ||
            assignment.product?.id,
        )
        .filter(Boolean),
    [activeAssignments],
  );
  const selectedIds = selection ?? assignedIds;
  const unavailableSelectedIds = activeAssignments
    .filter((assignment) => {
      const productId = assignment.productId || assignment.product_id || assignment.product?.id;
      return selectedIds.includes(productId) && assignment.product?.status !== "active";
    })
    .map((assignment) => assignment.productId || assignment.product_id || assignment.product?.id)
    .filter(Boolean);
  const pagination = getApiPagination(productsResponse, "products");
  const exceedsProductLimit = selectedIds.length > 100;
  const { mutate: updateTenantProducts, isPending } = useUpdate({
    endpoint: `/${tenantProductsKey}`,
    queryKey: "tenants",
    moduleName: "Tenant products",
  });
  const toggleProduct = (productId) => {
    setSelection((current) => {
      const next = new Set(current ?? assignedIds);
      if (next.has(productId)) next.delete(productId);
      else next.add(productId);
      return [...next];
    });
  };

  const saveProducts = () => {
    const validation = tenantProductMappingSchema.safeParse({
      productIds: selectedIds,
    });
    if (!validation.success) {
      notify.error(
        validation.error.issues[0]?.message || "Select valid tenant products",
      );
      return;
    }
    updateTenantProducts(
      { body: validation.data },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: [tenantProductsKey] });
          closePanel();
        },
      },
    );
  };

  const removeAssignedProduct = (productId) => {
    setSelection((current) =>
      (current ?? assignedIds).filter((id) => id !== productId),
    );
  };

  return (
    <Offcanvas
      open={isOpen}
      onClose={closePanel}
      title="Manage tenant products"
      subtitle={tenant?.name || ""}
      side="right"
      width="55%"
      loading={isLoadingAssignments}
    >
      {isOpen && (
        <div className="space-y-4">
          {!hasActiveContext && (
            <p
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
            >
              Product mappings can only be changed while this tenant and a
              product are the active context.
            </p>
          )}
          {!tenantIsActive && (
            <p
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
            >
              Only active tenants can be assigned products.
            </p>
          )}
          {isAssignmentError && (
            <p
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
            >
              {getApiErrorMessage(
                assignmentError,
                "Failed to load tenant product mappings",
              )}
            </p>
          )}
          <p className="text-sm text-muted-foreground">
            Select up to 100 active products. Saving replaces the tenant&apos;s
            complete product assignment set.
          </p>
          <p className="text-xs text-muted-foreground">
            Remove any existing assignments that no longer appear in the active
            product catalog before saving.
          </p>

          {activeAssignments.length > 0 && (
            <section className="space-y-2 rounded-xl border border-border p-3">
              <h3 className="text-xs font-semibold text-foreground">
                Currently assigned products
              </h3>
              <div className="flex flex-wrap gap-2">
                {activeAssignments.map((assignment) => {
                  const productId =
                    assignment.productId ||
                    assignment.product_id ||
                    assignment.product?.id;
                  if (!productId) return null;
                  const isSelected = selectedIds.includes(productId);
                  return (
                    <span
                      key={productId}
                      className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs text-foreground"
                    >
                      {assignment.product?.name || "Product"}
                      {assignment.product?.status !== "active" && (
                        <span className="text-destructive">inactive</span>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          isSelected && removeAssignedProduct(productId)
                        }
                        disabled={!canManage || !hasActiveContext || !isSelected}
                        className="font-semibold text-primary disabled:cursor-default disabled:text-muted-foreground"
                      >
                        {isSelected ? "Remove" : "Will be removed"}
                      </button>
                    </span>
                  );
                })}
              </div>
            </section>
          )}

          <label className="relative block">
            <span className="sr-only">Search active products</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              maxLength={200}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search active products by name"
              className="w-full rounded-lg border border-input bg-background py-2 pl-9 pr-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/20"
            />
          </label>

          <div className="max-h-[45vh] divide-y divide-border overflow-y-auto rounded-xl border border-border">
            {isProductsError ? (
              <p role="alert" className="p-5 text-sm text-destructive">
                {getApiErrorMessage(
                  productsError,
                  "Failed to load active products",
                )}
              </p>
            ) : isLoadingProducts ? (
              <p className="p-5 text-sm text-muted-foreground">
                Loading active products...
              </p>
            ) : products.length ? (
              products.map((product) => {
                const checked = selectedIds.includes(product.id);
                return (
                  <label
                    key={product.id}
                    className="flex cursor-pointer items-start gap-3 p-4 transition-colors hover:bg-muted/40"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={
                        !canManage ||
                        !hasActiveContext ||
                        !tenantIsActive ||
                        isFetchingProducts ||
                        (!checked && selectedIds.length >= 100)
                      }
                      onChange={() => toggleProduct(product.id)}
                      className="mt-1 size-4 accent-primary"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-foreground">
                        {product.name}
                      </span>
                      <span className="mt-1 block font-mono text-xs text-muted-foreground">
                        {product.code}
                      </span>
                    </span>
                  </label>
                );
              })
            ) : (
              <p className="p-5 text-sm text-muted-foreground">
                No active products found.
              </p>
            )}
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || isFetchingProducts}
                className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-foreground disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-xs text-muted-foreground">
                Page {pagination.currentPage || page} of{" "}
                {pagination.totalPage || 1}
              </span>
              <button
                type="button"
                onClick={() => setPage((current) => current + 1)}
                disabled={
                  isFetchingProducts ||
                  !(pagination.nextPage || page < (pagination.totalPage || 1))
                }
                className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-foreground disabled:opacity-40"
              >
                Next
              </button>
            </div>
            <button
              type="button"
              onClick={saveProducts}
              disabled={
                !canManage ||
                !hasActiveContext ||
                !tenantIsActive ||
                isPending ||
                isLoadingAssignments ||
                isFetchingAssignments ||
                isFetchingProducts ||
                isAssignmentError ||
                isProductsError ||
                exceedsProductLimit ||
                unavailableSelectedIds.length > 0
              }
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? "Saving..." : `Save ${selectedIds.length} selected`}
            </button>
          </div>
          {exceedsProductLimit && (
            <p role="alert" className="text-sm text-destructive">
              The backend allows at most 100 mapped products. Remove some
              products before saving.
            </p>
          )}
          {unavailableSelectedIds.length > 0 && (
            <p role="alert" className="text-sm text-destructive">
              Remove inactive products before saving; only active products can be assigned.
            </p>
          )}
        </div>
      )}
    </Offcanvas>
  );
};

export default ManageTenantProducts;
