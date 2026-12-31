import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Search } from "lucide-react";
import Offcanvas from "@/components/common/Offcanvas";
import { notify } from "@/components/Notify";
import { useFetch, useUpdate } from "@/hooks/api";
import { getApiErrorMessage, getApiList, getApiPagination } from "../moduleFeatureResponse";

const ManageProductModules = ({ isOpen, onClose, product }) => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [selection, setSelection] = useState(null);
  const closePanel = () => {
    setSelection(null);
    onClose();
  };
  const params = {
    page,
    limit: 50,
    ...(search.trim() ? { search: search.trim(), searchField: "name" } : {}),
  };
  const {
    data: moduleResponse,
    isLoading: isLoadingModules,
    error: moduleError,
    isError: isModuleError,
  } = useFetch(
    "modules",
    null,
    params,
    { enabled: Boolean(isOpen), placeholderData: (previous) => previous },
  );
  const {
    data: assignmentResponse,
    isLoading: isLoadingAssignments,
    error: assignmentError,
    isError: isAssignmentError,
  } = useFetch(
    `products/${product?.id}/modules`,
    null,
    {},
    { enabled: Boolean(isOpen && product?.id) },
  );

  useEffect(() => {
    if (isModuleError) notify.error(getApiErrorMessage(moduleError, "Failed to load modules"));
  }, [isModuleError, moduleError]);
  useEffect(() => {
    if (isAssignmentError) notify.error(getApiErrorMessage(assignmentError, "Failed to load product modules"));
  }, [isAssignmentError, assignmentError]);

  const modules = getApiList(moduleResponse, "modules");
  const assignments = getApiList(assignmentResponse, "productModules");
  const assignedIds = useMemo(
    () => assignments
      .map((assignment) => assignment.module_id || assignment.moduleId || assignment.module?.id)
      .filter(Boolean),
    [assignments],
  );
  const selectedIds = selection ?? assignedIds;
  const unavailableSelectedIds = assignments
    .filter((assignment) => {
      const moduleId = assignment.module_id || assignment.moduleId || assignment.module?.id;
      return selectedIds.includes(moduleId) && assignment.module?.status !== "active";
    })
    .map((assignment) => assignment.module_id || assignment.moduleId || assignment.module?.id)
    .filter(Boolean);
  const pagination = getApiPagination(moduleResponse, "modules");
  const requestExceedsLimit =
    new TextEncoder().encode(JSON.stringify({ moduleIds: selectedIds })).length > 8 * 1024;
  const { mutate: updateProductModules, isPending } = useUpdate({
    endpoint: `/products/${product?.id}/modules`,
    queryKey: "products",
    moduleName: "Product modules",
  });

  const toggleModule = (moduleId) => {
    setSelection((current) => {
      const next = new Set(current ?? assignedIds);
      if (next.has(moduleId)) next.delete(moduleId);
      else next.add(moduleId);
      return [...next];
    });
  };

  const saveModules = () => {
    updateProductModules(
      { body: { moduleIds: selectedIds } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: [`products/${product.id}/modules`] });
          closePanel();
        },
      },
    );
  };

  const productIsActive = product?.status === "active";

  return (
    <Offcanvas
      open={isOpen}
      onClose={closePanel}
      title="Manage product modules"
      subtitle={product?.name || ""}
      loading={isLoadingAssignments}
      width="45%"
    >
      {isOpen && (
        <div className="space-y-4">
          {!productIsActive && (
            <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              Only active products can be mapped to modules.
            </p>
          )}
          {isModuleError && (
            <p role="alert" className="rounded-lg border border-destructive/30 p-3 text-sm text-destructive">
              {getApiErrorMessage(moduleError, "Modules could not be loaded.")}
            </p>
          )}
          {isAssignmentError && (
            <p role="alert" className="rounded-lg border border-destructive/30 p-3 text-sm text-destructive">
              {getApiErrorMessage(assignmentError, "Product module assignments could not be loaded.")}
            </p>
          )}
          <p className="text-sm text-muted-foreground">
            Products inherit feature catalogs assigned to their modules. Manage those feature assignments from the Modules page.
          </p>
          {assignments.length > 0 && (
            <section className="space-y-2 rounded-xl border border-border p-3">
              <h3 className="text-xs font-semibold text-foreground">Currently assigned modules</h3>
              <div className="flex flex-wrap gap-2">
                {assignments.map((assignment) => {
                  const moduleId = assignment.module_id || assignment.moduleId || assignment.module?.id;
                  if (!moduleId) return null;
                  const isSelected = selectedIds.includes(moduleId);
                  return (
                    <span
                      key={moduleId}
                      className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs text-foreground"
                    >
                      {assignment.module?.name || "Module"}
                      {assignment.module?.status !== "active" && (
                        <span className="text-destructive">inactive</span>
                      )}
                      <button
                        type="button"
                        onClick={() => isSelected && toggleModule(moduleId)}
                        disabled={!productIsActive || !isSelected}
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
            <span className="sr-only">Search modules</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              maxLength={200}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search modules"
              className="w-full rounded-lg border border-input bg-background py-2 pl-9 pr-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/20"
            />
          </label>

          <div className="divide-y divide-border overflow-hidden rounded-xl border border-border">
            {isLoadingModules ? (
              <p className="p-5 text-sm text-muted-foreground">Loading modules…</p>
            ) : modules.length ? modules.map((module) => {
              const checked = selectedIds.includes(module.id);
              const active = module.status === "active";
              return (
                <label
                  key={module.id}
                  className={`flex items-start gap-3 p-4 ${active || checked ? "cursor-pointer hover:bg-muted/40" : "cursor-not-allowed opacity-60"}`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={!productIsActive || (!active && !checked)}
                    onChange={() => toggleModule(module.id)}
                    className="mt-1 size-4 accent-primary"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
                      {module.name}
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium uppercase text-muted-foreground">
                        {module.status || "unknown"}
                      </span>
                    </span>
                    {module.description && (
                      <span className="mt-1 block text-xs text-muted-foreground">{module.description}</span>
                    )}
                  </span>
                </label>
              );
            }) : (
              <p className="p-5 text-sm text-muted-foreground">No modules found.</p>
            )}
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || isLoadingModules}
                className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-foreground disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-xs text-muted-foreground">
                Page {pagination.currentPage || page} of {pagination.totalPage || 1}
              </span>
              <button
                type="button"
                onClick={() => setPage((current) => current + 1)}
                disabled={isLoadingModules || !(pagination.nextPage || page < (pagination.totalPage || 1))}
                className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-foreground disabled:opacity-40"
              >
                Next
              </button>
            </div>
            <button
              type="button"
              onClick={saveModules}
              disabled={!product?.id || !productIsActive || isPending || isLoadingAssignments || isLoadingModules || isAssignmentError || isModuleError || requestExceedsLimit || unavailableSelectedIds.length > 0}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? "Saving…" : `Save ${selectedIds.length} selected`}
            </button>
          </div>
          {requestExceedsLimit && (
            <p role="alert" className="text-sm text-destructive">
              Selected module IDs exceed the server&apos;s 8 KB request limit. Remove some selections before saving.
            </p>
          )}
          {unavailableSelectedIds.length > 0 && (
            <p role="alert" className="text-sm text-destructive">
              Remove inactive module assignments before saving; only active modules can be mapped.
            </p>
          )}
        </div>
      )}
    </Offcanvas>
  );
};

export default ManageProductModules;
