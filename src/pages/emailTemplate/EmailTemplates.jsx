import React, { useEffect } from 'react';
import { Plus } from 'lucide-react';
import DataTable from '@/components/common/DataTable';
import { useListQuery } from '@/hooks/filter/useListQuery';
import SearchWithDropdown from '@/components/common/SearchWithDropdown';
import ClearFiltersButton from '@/components/common/ClearFiltersButton';
import { getEmailTemplateColumns } from '@/config/columns/emailTemplateColumns';
import { useCommon } from '@/context/CommonContext';
import { HOME, EMAIL_TEMPLATES } from '@/routes/webRoutes';
import ActionButton from '@/components/common/ActionButton';
import { useDelete, useFetch, usePatch } from '@/hooks/api';
import ConfirmDeleteModal from '@/components/common/ConfirmDeleteModal';
import { useOutlet } from 'react-router-dom';
import { usePagination } from '@/hooks/pagination/usePagination';
import ImportButton from '@/components/common/ImportButton';
import { useAccess } from '@/hooks/useAccess'; 
// import HelpPdfButton from '@/components/helpGuide/HelpPdfButton';

const EMAIL_TEMPLATE_SEARCH_FIELDS = [
  { name: 'name', label: 'Name' },
  { name: 'templateKey', label: 'Template Key' },
];

const EmailTemplates = () => {
  const { setBreadcrumbs, openModal, closeModal, modalState, isGlobalLoading, setUpdateId } = useCommon();
  const outlet = useOutlet();

  const { page, limit, handlePagination } = usePagination(10);
  const list = useListQuery(handlePagination);

  const { isReady, canModule, canPerformOnRecord } = useAccess();
  
  const canRead = canModule("email-templates", "read"); 
  const canCreate = canModule("email-templates", "create");

  useEffect(() => {
    setBreadcrumbs([
      { href: HOME, label: "Home" },
      { href: EMAIL_TEMPLATES, label: "Email Templates" }
    ]);
  }, [setBreadcrumbs]);

  const { data: response, isLoading: isTableLoading } = useFetch(
    'dynamic-email',
    null,
    { page, limit, ...list.params },
    { 
      placeholderData: (prev) => prev,
      enabled: isReady && canRead 
    }
  );

  const templateData = Array.isArray(response?.data)
    ? response.data
    : response?.data?.emailTemplates || [];

  const apiMeta = response?.meta || {};
  const paginationData = apiMeta.pagination || {};

  const { mutate: deleteTemplate, isPending: isDeleting } = useDelete(
    'dynamic-email',
    'Email Template',
    null
  );

  const { mutateAsync: patchTemplate } = usePatch({
    queryKey: "dynamic-email",
    moduleName: "Email Template",
    options: {
      enableCache: false,
      cacheListKey: "emailTemplates",
      responseItemKey: "data"
    }
  });

  const handleAction = async (actionType, rowData, value) => {
    if (actionType === 'edit') {
      setUpdateId(rowData.id);
      openModal('EMAIL_TEMPLATE');
    } else if (actionType === 'delete') {
      openModal('DELETE_EMAIL_TEMPLATE', rowData);
    } else if (actionType === 'status') {
      await patchTemplate({
        endpoint: "/dynamic-email",
        id: rowData.id,
        data: { fieldName: "status", fieldValue: value }
      });
    }
  };

  const handleDeleteConfirm = () => {
    const templateId = modalState.data?.id;

    deleteTemplate(
      {
        endpoint: `/dynamic-email/${templateId}`,
        id: templateId
      },
      {
        onSuccess: () => {
          closeModal();
        }
      }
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

  const isDeleteModalOpen = modalState.isOpen && modalState.type === 'DELETE_EMAIL_TEMPLATE';

  const templateColumns = getEmailTemplateColumns(handleAction, { canPerformOnRecord });

  if (outlet) return outlet;

  if (!isReady) return <div className="px-5 pt-5 text-sm text-muted-foreground flex items-center gap-2"><div className="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin"></div> Loading access permissions...</div>;
  if (!canRead) return <div className="px-5 pt-5 text-sm font-medium text-destructive">Permission denied. You don't have access to view email templates.</div>;

  return (
    <div className="max-w-full px-3 pt-1">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-3 gap-3 w-full">
        
        <div className="w-full md:w-auto flex-1 min-w-0">
          <SearchWithDropdown
            searchableField={EMAIL_TEMPLATE_SEARCH_FIELDS}
            searching={list.searching}
            setSearching={list.setSearching}
          />
        </div>

        <div className="flex flex-wrap items-center justify-end md:justify-end gap-2 w-full md:w-auto shrink-0">
          <ClearFiltersButton count={list.activeFilterCount} onClick={list.clearColumnFilters} />
          
          {/* <HelpPdfButton /> */}
          {canCreate && (
            <ActionButton onClick={() => openModal('EMAIL_TEMPLATE')}>
              <Plus size={14} className="mr-0" /> 
              <span className="hidden sm:inline">Add Email Template</span>
              <span className="sm:hidden">Add Template</span>
            </ActionButton>
          )}

          <ImportButton moduleName="Email Templates" endpoint="dynamic_email" queryKey="dynamic-email" />
        </div>
      </div>

      <div>
        <DataTable
          columns={templateColumns}
          data={templateData}
          meta={meta}
          isLoading={isTableLoading || isDeleting || isGlobalLoading}
          searchPlaceholder="Search templates by name or key..."
        />
      </div>

      <ConfirmDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={closeModal}
        onConfirm={handleDeleteConfirm}
        itemName={modalState.data?.name || modalState.data?.templateKey || "this template"}
        isPending={isDeleting}
      />

      {canCreate && (
        <button
          onClick={() => openModal('EMAIL_TEMPLATE')}
          className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full flex items-center justify-center shadow-lg z-50 active:scale-90 transition-transform"
        >
          <Plus size={24} strokeWidth={2.5} />
        </button>
      )}
    </div>
  );
};

export default EmailTemplates;