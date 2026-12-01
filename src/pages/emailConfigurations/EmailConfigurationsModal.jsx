import React, { useEffect, useState, useMemo } from 'react';
import Modal from '@/components/common/Modal';
import DynamicForm from '@/components/common/DynamicForm';
import { useCommon } from '@/context/CommonContext';
import { useCreate, usePatch, useFetch } from '@/hooks/api'; 
import { useQueryClient } from '@tanstack/react-query';

import emailConfigurationSchema from './schemas/emailConfigurationSchema';
import { getEmailConfigurationFormFields } from './fields/emailConfigurationFormFields';
import { buildPayload, toFormValues } from './emailConfigurationPayload';
import { ALL_MODULES, CREATE_DEFAULTS } from './constants';

import { menuSections } from '@/routes/menuConfig';
import { useSelectOptions } from '@/hooks/useInfiniteOptions/useSelectOptions';
import { useInfiniteOptions } from '@/hooks/useInfiniteOptions/useInfiniteOptions';
import { useInfiniteOptionsModule } from '@/hooks/useInfiniteOptions/useInfiniteOptionsModule';

const formatToValue = (name) => {
  return name ? String(name).replace(/\s+/g, '-').toLowerCase() : '';
};

const extractValue = (val) => {
  if (!val) return null;
  if (typeof val === 'object' && val.value !== undefined) return val.value; 
  if (val.target && val.target.value !== undefined) return val.target.value; 
  return val; 
};

const EmailConfigurationsModal = () => {
  const queryClient = useQueryClient();
  const { modalState, closeModal, setIsGlobalLoading, updateId, setUpdateId } = useCommon();

  const isEmailConfigModalOpen = modalState.isOpen && modalState.type === 'EMAIL_CONFIG';
  const isEditMode = !!updateId;
  const isDetailPage = modalState.data?.isDetailPage === true;

  const [selectedModuleType, setSelectedModuleType] = useState(null);
  const [selectedFormType, setSelectedFormType] = useState(null);
  const [selectedModuleId, setSelectedModuleId] = useState(null);
  const [selectedEntityType, setSelectedEntityType] = useState('record');
  const [selectedFormId, setSelectedFormId] = useState(null);

  const { data: fetchResponse, isLoading: isFetching } = useFetch(
    'email-configurations',
    updateId,
    {},
    { enabled: !!updateId && isEmailConfigModalOpen, staleTime: 0, refetchOnMount: 'always' }
  );

  const fetchedData = fetchResponse?.data?.detail || null;

  // Edit mode: copy the fetched configuration into the selection state once per record.
  // Done during render (not in an effect) so there is no extra render pass, and keyed by record id
  // so a background refetch of the same record never overwrites what the user is changing.
  const [syncedKey, setSyncedKey] = useState(null);
  const fetchedKey = fetchedData ? (fetchedData.id ?? updateId) : null;

  if (fetchedKey && fetchedKey !== syncedKey) {
    setSyncedKey(fetchedKey);
    setSelectedModuleType(fetchedData.moduleType);
    setSelectedFormType(fetchedData.formType);
    setSelectedModuleId(fetchedData.moduleId);
    setSelectedEntityType(fetchedData.entityType || 'record');
    setSelectedFormId(fetchedData.formId || null);
  }

  // "All modules" (*) has no forms to list
  const isRealModuleSelected = !!selectedModuleId && selectedModuleId !== ALL_MODULES;

  // Dynamic modules and forms come from the module-builder API; emails and tenants from the main API.
  // All four dropdowns are searchable with infinite scroll.
 const moduleSelect = useSelectOptions(`modules/list`, { limit: 10 }, {
    module: true,
    enabled: isEmailConfigModalOpen && selectedModuleType === 'dynamic',
    dataKey: "data.modules",
    searchKey: "search",
    staleTime: 0,
    refetchOnMount: 'always',
  });

  // a new module has no id yet, so "any module" is needed for create / update rules on modules
  const dynamicModuleOptions = useMemo(
    () => [{ label: 'All modules (any module)', value: ALL_MODULES }, ...moduleSelect.options],
    [moduleSelect.options]
  );

const formSelect = useSelectOptions(`forms/list`, { limit: 10, moduleId: selectedModuleId }, {
    module: true,
    enabled: isEmailConfigModalOpen && selectedFormType === 'dynamic' && isRealModuleSelected,
    dataKey: "data.forms",
    labelKey: (f) => f.displayName || f.name,
    searchKey: "search",
    staleTime: 0,
    refetchOnMount: 'always',
  });

  // keys of the selected form: used to pick the field for "field change" on records
const {
    options: recordFieldOptions,
    loadMore: loadMoreRecordFields,
    hasMore: hasMoreRecordFields,
    isFetchingMore: isFetchingRecordFields,
    setSearchTerm: handleRecordFieldSearch,
    isLoading: isLoadingRecordFields
  } = useInfiniteOptionsModule(`fields/list`, { limit: 10, formId: selectedFormId }, { 
    enabled:
      isEmailConfigModalOpen &&
      selectedModuleType === 'dynamic' &&
      selectedEntityType === 'record' &&
      !!selectedFormId,
    dataKey: "data.fields",
    labelKey: "displayName",
    valueKey: "key",
    searchKey: "search",
    staleTime: 0,
    refetchOnMount: 'always'
  });

 const emailSelect = useSelectOptions(`dynamic-email/list`, { limit: 10 }, {
    enabled: isEmailConfigModalOpen,
    dataKey: "data.templates",
    valueKey: "templateKey",
    searchKey: "search",
    staleTime: 0,
    refetchOnMount: 'always',
  });

const tenantSelect = useSelectOptions(`tenants`, { limit: 10 }, {
    enabled: isEmailConfigModalOpen,
    dataKey: "data.tenants",
    searchKey: "search",
    staleTime: 0,
    refetchOnMount: 'always',
  });

  // ---- recipients
 const {
    options: roleOptions,
    loadMore: loadMoreRoles,
    hasMore: hasMoreRoles,
    isFetchingMore: isFetchingRoles,
    setSearchTerm: handleRoleSearch,
    isLoading: isLoadingRoles
  } = useInfiniteOptions(`roles/list`, { limit: 10 }, {
    enabled: isEmailConfigModalOpen,
    dataKey: "data.roles",
    labelKey: "name",
    valueKey: "id",
    searchKey: "search",
    staleTime: 0,
    refetchOnMount: 'always'
  });

 const {
    options: userOptions,
    loadMore: loadMoreUsers,
    hasMore: hasMoreUsers,
    isFetchingMore: isFetchingUsers,
    setSearchTerm: handleUserSearch,
    isLoading: isLoadingUsers
  } = useInfiniteOptions(`users/list`, { limit: 10 }, {
    enabled: isEmailConfigModalOpen,
    dataKey: "data.users",
    labelKey: "name",
    valueKey: "id",
    searchKey: "search",
    staleTime: 0,
    refetchOnMount: 'always'
  });

 const {
    options: groupOptions,
    loadMore: loadMoreGroups,
    hasMore: hasMoreGroups,
    isFetchingMore: isFetchingGroups,
    setSearchTerm: handleGroupSearch,
    isLoading: isLoadingGroups
  } = useInfiniteOptions(`user-groups`, { limit: 10 }, {
    enabled: isEmailConfigModalOpen,
    dataKey: "data.userGroups",
    labelKey: "name",
    valueKey: "id",
    searchKey: "search",
    staleTime: 0,
    refetchOnMount: 'always'
  });

  const staticModulesList = useMemo(() => {
    return menuSections?.[0]?.items || [];
  }, []);
  
  const staticModuleOptions = useMemo(() => {
    return staticModulesList
      .filter(item => item.name)
      .map(item => ({ 
        label: item.name, 
        value: formatToValue(item.name) 
      }));
  }, [staticModulesList]);

  const staticFormOptions = useMemo(() => {
    if (!selectedModuleId) return [];
    
    const moduleObj = staticModulesList.find(m => formatToValue(m.name) === selectedModuleId);
    
    if (moduleObj && Array.isArray(moduleObj.subItems)) {
      return moduleObj.subItems.map(sub => ({ 
        label: sub.name, 
        value: formatToValue(sub.name) 
      }));
    }
    return [];
  }, [selectedModuleId, staticModulesList]);

  const currentModuleOptions = selectedModuleType === 'static' 
    ? staticModuleOptions 
    : (selectedModuleType === 'dynamic' ? dynamicModuleOptions : []);

  const currentFormOptions = selectedFormType === 'static' 
    ? staticFormOptions 
    : (selectedFormType === 'dynamic' ? formSelect.options : []);

  const formFields = getEmailConfigurationFormFields({
    tenantOptions: tenantSelect.options,
    isTenantLoading: tenantSelect.fieldProps.isLoading,
    tenantScrollProps: tenantSelect.scrollProps,
    moduleOptions: currentModuleOptions,
    formOptions: currentFormOptions,
    isModuleLoading: selectedModuleType === 'dynamic' ? moduleSelect.fieldProps.isLoading : false,
    isFormLoading: selectedFormType === 'dynamic' ? formSelect.fieldProps.isLoading : false,
    selectedModuleType,
    emailOptions: emailSelect.options,
    isEmailLoading: emailSelect.fieldProps.isLoading,
    emailScrollProps: emailSelect.scrollProps,
    
    onModuleTypeChange: (val) => {
      setSelectedModuleType(extractValue(val));
      setSelectedModuleId(null); 
    },
    onFormTypeChange: (val) => {
      setSelectedFormType(extractValue(val));
    },
    onModuleIdChange: (val) => {
      setSelectedModuleId(extractValue(val));
    },

    moduleScrollProps: selectedModuleType === 'dynamic' ? moduleSelect.scrollProps : {},
    formScrollProps: selectedFormType === 'dynamic' ? formSelect.scrollProps : {},

    selectedEntityType,
    recordFieldOptions,
    isRecordFieldLoading: isLoadingRecordFields,
    recordFieldScrollProps: {
      onLoadMore: loadMoreRecordFields,
      hasMore: hasMoreRecordFields,
      isFetchingMore: isFetchingRecordFields,
      onSearch: handleRecordFieldSearch,
    },
    roleOptions,
    isRoleLoading: isLoadingRoles,
    roleScrollProps: {
      onLoadMore: loadMoreRoles,
      hasMore: hasMoreRoles,
      isFetchingMore: isFetchingRoles,
      onSearch: handleRoleSearch,
    },
    userOptions,
    isUserLoading: isLoadingUsers,
    userScrollProps: {
      onLoadMore: loadMoreUsers,
      hasMore: hasMoreUsers,
      isFetchingMore: isFetchingUsers,
      onSearch: handleUserSearch,
    },
    groupOptions,
    isGroupLoading: isLoadingGroups,
    groupScrollProps: {
      onLoadMore: loadMoreGroups,
      hasMore: hasMoreGroups,
      isFetchingMore: isFetchingGroups,
      onSearch: handleGroupSearch,
    },
  });

  const { mutateAsync: createEmailConfig, isPending: isCreating } = useCreate(
    '/email-configurations',
    'email-configurations',
    'Email Configuration',
    null,
    { enableCache: false, cacheListKey: 'email-configurations', responseItemKey: 'data.emailConfiguration', disableInvalidate: false }
  );

  const { mutateAsync: updateEmailConfig, isPending: isUpdating } = usePatch({
    queryKey: 'email-configurations',
    moduleName: 'Email Configuration',
    disableInvalidate: false,
    options: { 
      enableCache: false, 
      cacheListKey: 'email-configurations', 
      responseItemKey: isDetailPage ? 'data.detail' : 'data.emailConfiguration', 
      idKey: 'id' 
    }
  });

  const isPending = isCreating || isUpdating;

  useEffect(() => {
    setIsGlobalLoading(isPending);
    return () => setIsGlobalLoading(false);
  }, [isPending, setIsGlobalLoading]);

  // API detail (nested recipients / conditions) -> flat form values
  const formDefaultValues = useMemo(() => toFormValues(fetchedData), [fetchedData]);

  const handleSubmit = async (formData) => {
    try {
      // flat form values -> body the auth service expects
      const payload = buildPayload(formData);

      if (isEditMode) {
        await updateEmailConfig({ 
          endpoint: '/email-configurations', 
          id: updateId, 
          data: payload 
        }, {
          onSuccess: () => {
            if (isDetailPage && updateId) queryClient.invalidateQueries({ queryKey: ["email-configurations", updateId] });
          }
        });
      } else {
        await createEmailConfig({ body: payload });
      }
      handleClose();
    } catch (error) {
      console.error("Form Submission Error:", error);
    }
  };

  const handleClose = () => {
    setUpdateId(null);
    setSyncedKey(null);
    setSelectedModuleType(null);
    setSelectedFormType(null);
    setSelectedModuleId(null);
    setSelectedEntityType('record');
    setSelectedFormId(null);
    closeModal();
  };

  return (
    <Modal
      isOpen={isEmailConfigModalOpen}
      onClose={handleClose}
      title={isEditMode ? "Update Email Configuration" : "Add New Email Configuration"}
      subtitle={isEditMode ? "Update the mapping for this email configuration." : "Fill in the details to map a new email event."}
    >
      {isFetching ? (
        <div className="py-10 text-center text-slate-500 font-medium">Loading details...</div>
      ) : (
        <DynamicForm
          schema={emailConfigurationSchema}
          fields={formFields}
          defaultValues={isEditMode ? formDefaultValues : CREATE_DEFAULTS}
          onSubmit={handleSubmit}
          submitText={isEditMode ? "Update Configuration" : "Save Configuration"}
          isPending={isPending}
          onValuesChange={(val, name, setValue) => {
            if (name === "moduleType") {
              const extractedType = extractValue(val.moduleType);
              setSelectedModuleType(extractedType);
              setSelectedModuleId(null); 
              setSelectedFormType(extractedType);
              setSelectedFormId(null);
              if (setValue) {
                setValue("moduleId", "");
                setValue("formId", "");
                setValue("formType", extractedType);
                setValue("fieldId", "");
                // definition events exist only for dynamic modules
                if (extractedType === "static") {
                  setValue("entityType", "record");
                  setSelectedEntityType("record");
                  if (val.event === "field_change") setValue("event", "");
                }
              }
            }
            if (name === "entityType") {
              const nextEntity = extractValue(val.entityType) || "record";
              setSelectedEntityType(nextEntity);
              if (setValue) {
                // attribute names differ per entity type
                setValue("fieldId", "");
                if (nextEntity === "module") {
                  setValue("formId", "");
                  setSelectedFormId(null);
                }
              }
            }
            if (name === "formType") {
              setSelectedFormType(extractValue(val.formType));
            }
            if (name === "moduleId") {
              setSelectedModuleId(extractValue(val.moduleId));
              setSelectedFormId(null);
              if (setValue) {
                setValue("formId", "");
                setValue("fieldId", "");
              }
            }
            if (name === "formId") {
              setSelectedFormId(extractValue(val.formId) || null);
              if (setValue && selectedEntityType === "record") setValue("fieldId", "");
            }
          }}
        />
      )}
    </Modal>
  );
};

export default EmailConfigurationsModal;
