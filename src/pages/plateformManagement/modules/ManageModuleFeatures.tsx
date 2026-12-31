import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Search } from "lucide-react";
import Offcanvas from "@/components/common/Offcanvas";
import { notify } from "@/components/Notify";
import { useFetch, useUpdate } from "@/hooks/api";
import { getApiErrorMessage, getApiList, getApiPagination } from "../moduleFeatureResponse";
import { useEffect } from "react";

const ManageModuleFeatures = ({ isOpen, onClose, module }) => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [selection, setSelection] = useState(null);
  const closePanel = () => {
    setSelection(null);
    onClose();
  };
  const params = { page, limit: 50, ...(search.trim() ? { search: search.trim(), searchField: "name" } : {}) };
  const {
    data: catalogResponse,
    isLoading: isLoadingCatalogs,
    error: catalogError,
    isError: isCatalogError,
  } = useFetch(
    "feature-catalogs/list",
    null,
    params,
    { enabled: Boolean(isOpen), placeholderData: (previous) => previous },
  );
  const {
    data: assignedResponse,
    isLoading: isLoadingAssigned,
    error: assignedError,
    isError: isAssignedError,
  } = useFetch(
    `modules/${module?.id}/features`,
    null,
    {},
    { enabled: Boolean(isOpen && module?.id) },
  );
  useEffect(() => {
    if (isCatalogError) notify.error(getApiErrorMessage(catalogError, "Failed to load active feature catalogs"));
  }, [isCatalogError, catalogError]);
  useEffect(() => {
    if (isAssignedError) notify.error(getApiErrorMessage(assignedError, "Failed to load module feature assignments"));
  }, [isAssignedError, assignedError]);
  const catalogs = getApiList(catalogResponse, "featureCatalogs");
  const assignments = getApiList(assignedResponse, "moduleFeatures");
  const assignedIds = useMemo(
    () => assignments.map((record) => record.featureId || record.feature?.id).filter(Boolean),
    [assignments],
  );
  const selectedIds = selection ?? assignedIds;
  const unavailableSelectedIds = assignments
    .filter((assignment) => {
      const featureId = assignment.featureId || assignment.feature?.id;
      return selectedIds.includes(featureId) && assignment.feature?.status !== "active";
    })
    .map((assignment) => assignment.featureId || assignment.feature?.id)
    .filter(Boolean);
  const requestExceedsLimit =
    new TextEncoder().encode(JSON.stringify({ featureIds: selectedIds })).length > 8 * 1024;
  const pagination = getApiPagination(catalogResponse, "featureCatalogs");
  const { mutate: updateModuleFeatures, isPending } = useUpdate({
    endpoint: `/modules/${module?.id}/features`,
    queryKey: "modules",
    moduleName: "Module features",
  });

  const toggleFeature = (featureId) => {
    setSelection((current) => {
      const next = new Set(current ?? assignedIds);
      if (next.has(featureId)) next.delete(featureId);
      else next.add(featureId);
      return [...next];
    });
  };

  const saveFeatures = () => {
    updateModuleFeatures(
      { body: { featureIds: selectedIds } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: [`modules/${module.id}/features`],
          });
          closePanel();
        },
      },
    );
  };

  return (
    <Offcanvas
      open={isOpen}
      onClose={closePanel}
      title="Manage module features"
      subtitle={module?.name || ""}
      loading={isLoadingAssigned}
      width="45%"
    >
      {isOpen && (
        <div className="space-y-4">
          {isCatalogError && (
            <p role="alert" className="rounded-lg border border-destructive/30 p-3 text-sm text-destructive">
              {getApiErrorMessage(catalogError, "Feature catalogs could not be loaded.")}
            </p>
          )}
          {isAssignedError && (
            <p role="alert" className="rounded-lg border border-destructive/30 p-3 text-sm text-destructive">
              {getApiErrorMessage(assignedError, "Module feature assignments could not be loaded.")}
            </p>
          )}
          <label className="relative block">
            <span className="sr-only">Search active features</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              maxLength={200}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search feature catalogs"
              className="w-full rounded-lg border border-input bg-background py-2 pl-9 pr-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/20"
            />
          </label>

          <div className="divide-y divide-border overflow-hidden rounded-xl border border-border">
            {isLoadingCatalogs ? (
              <p className="p-5 text-sm text-muted-foreground">Loading feature catalogs…</p>
            ) : catalogs.length ? catalogs.map((feature) => {
              const checked = selectedIds.includes(feature.id);
              return (
                <label key={feature.id} className="flex cursor-pointer items-start gap-3 p-4 transition-colors hover:bg-muted/40">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleFeature(feature.id)}
                    className="mt-1 size-4 accent-primary"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
                      {feature.name}
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium uppercase text-muted-foreground">{feature.featureType}</span>
                    </span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {Object.keys(feature.features || {}).length} configuration value{Object.keys(feature.features || {}).length === 1 ? "" : "s"}
                    </span>
                  </span>
                </label>
              );
            }) : (
              <p className="p-5 text-sm text-muted-foreground">No active feature catalogs found.</p>
            )}
          </div>

          {assignments.length > 0 && (
            <section className="space-y-2 rounded-xl border border-border p-3">
              <h3 className="text-xs font-semibold text-foreground">Currently assigned</h3>
              <div className="flex flex-wrap gap-2">
                {assignments.map((assignment) => {
                  const featureId = assignment.featureId || assignment.feature?.id;
                  if (!featureId) return null;
                  const isSelected = selectedIds.includes(featureId);
                  const isInactive = assignment.feature?.status !== "active";
                  return (
                    <span key={featureId} className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs text-foreground">
                      {assignment.feature?.name || "Unavailable feature"}
                      {isInactive && <span className="text-destructive">inactive</span>}
                      <button
                        type="button"
                        onClick={() => isSelected && toggleFeature(featureId)}
                        disabled={!isSelected}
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

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || isLoadingCatalogs}
                className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-foreground disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-xs text-muted-foreground">Page {pagination.currentPage || page} of {pagination.totalPage || 1}</span>
              <button
                type="button"
                onClick={() => setPage((current) => current + 1)}
                disabled={isLoadingCatalogs || !(pagination.nextPage || page < (pagination.totalPage || 1))}
                className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-foreground disabled:opacity-40"
              >
                Next
              </button>
            </div>
            <button
              type="button"
              onClick={saveFeatures}
              disabled={!module?.id || isPending || isLoadingAssigned || isLoadingCatalogs || isAssignedError || isCatalogError || requestExceedsLimit || unavailableSelectedIds.length > 0}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? "Saving…" : `Save ${selectedIds.length} selected`}
            </button>
          </div>
          {requestExceedsLimit && (
            <p role="alert" className="text-sm text-destructive">
              Selected feature IDs exceed the server&apos;s 8 KB request limit. Remove some selections before saving.
            </p>
          )}
          {unavailableSelectedIds.length > 0 && (
            <p role="alert" className="text-sm text-destructive">
              Remove inactive feature assignments before saving; only active catalogs can be mapped.
            </p>
          )}
        </div>
      )}
    </Offcanvas>
  );
};

export default ManageModuleFeatures;
