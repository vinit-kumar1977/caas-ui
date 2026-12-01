import React, { useEffect, useState, useMemo, useRef } from "react";
import { Plus, Filter } from "lucide-react";
import DataTable from "@/components/common/DataTable";
import { useCommon } from "@/context/CommonContext";
import { EMAIL_CONFIGURATIONS, HOME } from "@/routes/webRoutes"; 
import ActionButton from "@/components/common/ActionButton";
import ExportButton from "@/components/common/ExportButton";
import { deriveExportColumns } from "@/services/exportService";
import { useDelete, useFetch, usePatch } from "@/hooks/api";
import ConfirmDeleteModal from "@/components/common/ConfirmDeleteModal";
import { useOutlet } from "react-router-dom";
import { usePagination } from "@/hooks/pagination/usePagination";
import SearchWithDropdown from "@/components/common/SearchWithDropdown";
import { getEmailConfigurationColumns } from "./column/emailConfigurationColumns";
import { useAccess } from "@/hooks/useAccess";
// import HelpPdfButton from '@/components/helpGuide/HelpPdfButton';

const EmailConfigurations = () => {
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
  
  const { isReady, canModule, canPerformOnRecord } = useAccess();
  const canRead = canModule("email-configurations", "read");
  const canCreate = canModule("email-configurations", "create");

  const searchableField = [
    { name: 'moduleType', label: "Module Type" },
    { name: 'moduleId', label: "Module ID" },
    { name: 'entityType', label: "Applies To (record/module/form/field)" },
    { name: 'event', label: "Event" },
    { name: 'templateKey', label: "Template Key" }
  ];
  const [searching, setSearching] = useState({ searchField: "moduleType", searchValue: "" });

  useEffect(() => {
    setBreadcrumbs([
      { href: HOME, label: "Home" },
      { href: EMAIL_CONFIGURATIONS || "/email-configurations", label: "Email Configurations" },
    ]);
  }, [setBreadcrumbs]);

  const [sorting, setSorting] = useState([]);
  const sortBy = sorting[0]?.id;
  const sortOrder = sorting[0]?.desc ? "DESC" : "ASC";

  const { data: response, isLoading: isTableLoading } = useFetch(
    "email-configurations",
    null,
    { 
      page, 
      limit, 
      ...(sortBy ? { sortBy, sortOrder } : {}),
      ...(searching?.searchValue ? {
        searchField: searching.searchField,
        search: searching.searchValue,
      } : {}), 
    },
    { enabled: isReady && canRead } 
  );

  const emailConfigurationsData = response?.data?.emailConfigurations || [];
  const apiMeta = response?.meta || {};
  const paginationData = apiMeta.pagination || {};

  const { mutate: deleteEmailConfig, isPending: isDeleting } = useDelete(
    "email-configurations",
    "Email Configurations",
    null,
    {
      enableCache: false,
      cacheListKey: "email-configurations",
      disableInvalidate: false,
    },
  );

  const { mutateAsync: patchEmailConfig } = usePatch({
    queryKey: "email-configurations",
    moduleName: "Email Configuration status",
    options: {
      enableCache: false,
      cacheListKey: "emailConfigurations", 
      responseItemKey: "data"
    }
  });

  const handleAction = async (actionType, rowData, value) => {
    if (actionType === "edit") {
      setUpdateId(rowData.id);
      openModal("EMAIL_CONFIG");
    } else if (actionType === "delete") {
      openModal("DELETE_EMAIL_CONFIG", rowData);
    } else if (actionType === "status") {
      await patchEmailConfig({
        endpoint: "/email-configurations",
        id: rowData.id,
        data: { isActive: value } 
      });
    }
  };

  const handleDeleteConfirm = () => {
    const emailConfigurationsId = modalState.data?.id;

    deleteEmailConfig(
      {
        endpoint: `/email-configurations/${emailConfigurationsId}`,
        id: emailConfigurationsId,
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
    sorting,
    onSortChange: (next) => {
      setSorting(next);
      handlePagination(1, null); 
    },
  };

  const isDeleteModalOpen =
    modalState.isOpen && modalState.type === "DELETE_EMAIL_CONFIG";

  const handlersRef = useRef({});
  handlersRef.current = { handleAction, canPerformOnRecord };

  const emailConfigColumns = useMemo(
    () =>
      getEmailConfigurationColumns(
        (...args) => handlersRef.current.handleAction(...args),
        {
          canPerformOnRecord: (...args) =>
            handlersRef.current.canPerformOnRecord ? handlersRef.current.canPerformOnRecord(...args) : true,
        }
      ),
    []
  );
  
  const emailConfigExportColumns = useMemo(
    () => deriveExportColumns(emailConfigColumns),
    [emailConfigColumns]
  );

  if (outlet) return outlet;

  if (!isReady) return <div className="px-5 pt-5 text-sm text-muted-foreground flex items-center gap-2"><div className="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin"></div> Loading access permissions...</div>;
  if (!canRead) return <div className="px-5 pt-5 text-sm font-medium text-destructive">Permission denied. You don't have access to view email configurations.</div>;

  return (
    <div className="max-w-full px-3 pt-1 relative h-full">
      <div className="flex flex-row items-center justify-end mb-1 gap-2 w-full">
        
        <div className="flex-1 md:flex-none">
          <SearchWithDropdown 
            searchableField={searchableField} 
            searching={searching} 
            setSearching={setSearching}
          />
        </div>

        <div className="flex items-center justify-end gap-1 shrink-0">
          
          {/* <HelpPdfButton /> */}
          <div className="hidden md:block">
            {canCreate && (
                <ActionButton onClick={() => openModal("EMAIL_CONFIG")}>
                  <Plus size={14} />
                  Add Configuration 
                </ActionButton>
            )}
          </div>

          <button className="shrink-0 rounded border border-slate-200 bg-white px-2 py-1.5 text-slate-600 shadow-sm transition-all hover:bg-slate-50">
            <Filter size={14} />
          </button>

          <ExportButton
            moduleName="Email Configurations" 
            data={emailConfigurationsData}
            columns={emailConfigExportColumns}
          />
        </div>
      </div>

      <div>
        <DataTable
          columns={emailConfigColumns}
          data={emailConfigurationsData}
          meta={meta}
          isLoading={isTableLoading || isDeleting || isGlobalLoading}
          searchPlaceholder="Search configuration by Template Key or Module..." 
        />
      </div>

      <ConfirmDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={closeModal}
        onConfirm={handleDeleteConfirm}
        itemName={
          modalState.data?.templateKey || modalState.data?.moduleId || "this configuration" 
        }
        isPending={isDeleting}
      />

      {canCreate && (
          <button
            onClick={() => openModal("EMAIL_CONFIG")}
            className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full flex items-center justify-center shadow-lg z-50 active:scale-90 transition-transform"
          >
            <Plus size={24} strokeWidth={2.5} />
          </button>
      )}

    </div>
  );
};

export default EmailConfigurations;