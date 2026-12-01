import React, { useEffect, useMemo } from 'react';
import Modal from '@/components/common/Modal';
import DynamicForm from '@/components/common/DynamicForm';
import { useCommon } from '@/context/CommonContext';
import { useCreate, useUpdate, useFetch } from '@/hooks/api';
import { emailTemplateFormFields } from '@/config/formFields/emailTemplateFields';
import emailTemplateSchema from '@/config/schemas/emailTemplateSchema';
import { useSelectOptions } from '@/hooks/useInfiniteOptions/useSelectOptions';
import SendTestEmailDialog from './SendTestEmailDialog';
import PreviewTemplateDialog from './PreviewTemplateDialog';
import { stripEmailCodeFence } from './emailTemplateUtils';

const htmlToPlainText = (html = "") => {
  if (!html) return "";

  const withLineBreaks = html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h[1-6]|li|tr)>/gi, "\n");

  const parsed = new DOMParser().parseFromString(withLineBreaks, "text/html");

  return (parsed.body.textContent || "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
};

const ManageEmailTemplateModal = () => {
  const { modalState, closeModal, setIsGlobalLoading, updateId, setUpdateId } = useCommon();

  const isTemplateModalOpen = modalState.isOpen && modalState.type === 'EMAIL_TEMPLATE';
  const isEditMode = !!updateId;
  const isDetailPage = modalState.data?.isDetailPage === true; 

 const { data: fetchResponse, isLoading: isFetching } = useFetch(
    'dynamic-email',
    updateId,
    {},
    { enabled: !!updateId && isTemplateModalOpen, staleTime: 0, refetchOnMount: 'always' }
  );

  const fetchedData = fetchResponse?.data?.detail || null;

  // Tenant dropdown: searchable with infinite scroll. The saved tenant is passed as `selected`
  // so it still shows when it is not on the loaded pages.
const selectedTenant = useMemo(
    () => (isEditMode && fetchedData?.tenant
      ? [{ label: fetchedData.tenant.name, value: fetchedData.tenant.id }]
      : []),
    [isEditMode, fetchedData],
  );

 const tenantSelect = useSelectOptions('tenants', { limit: 10 }, {
    enabled: isTemplateModalOpen,
    dataKey: "data.tenants",
    searchKey: "search",
    staleTime: 0,
    selected: selectedTenant,
  });

  const fieldsWithDynamicOptions = useMemo(() => {
    return emailTemplateFormFields.map((field) => {
      const modifiedField = { ...field, ...(field.name === 'tenantId' ? tenantSelect.fieldProps : {}) };

      // isDefault is decided by the template type (master = default/global, tenant = not default)
      if (modifiedField.name === 'isDefault') {
        modifiedField.showIf = () => false;
      }

      if (isEditMode && modifiedField.name === 'templateKey') {
        modifiedField.disabled = true;
        modifiedField.readOnly = true;
      }

      return modifiedField;
    });
  }, [tenantSelect.fieldProps, isEditMode]);

  const defaultValues = useMemo(() => {
    if (isEditMode) {
      if (!fetchedData) return null;

      return {
        templateType: fetchedData.tenantId ? 'tenant' : 'master',
        tenantId: fetchedData.tenantId || "",
        templateKey: fetchedData.templateKey || "",
        name: fetchedData.name || "",
        subject: fetchedData.subject || "",
        status: fetchedData.status || "active",
        isDefault: !fetchedData.tenantId,
        body: stripEmailCodeFence(fetchedData.body || ""),
      };
    }

    return {
      templateType: undefined,
      tenantId: "",
      templateKey: "",
      name: "",
      subject: "",
      status: undefined,
      isDefault: false,
      body: "",
    };
  }, [isEditMode, fetchedData]);

  const { mutateAsync: createTemplate, isPending: isCreating } = useCreate(
    '/dynamic-email',
    'dynamic-email',
    'Email Template',
    null
  );

  const { mutateAsync: updateTemplate, isPending: isUpdating } = useUpdate({
    endpoint: `/dynamic-email/${updateId}`,
    queryKey: 'dynamic-email',
    moduleName: 'Email Template'
  });

  const isPending = isCreating || isUpdating;

  useEffect(() => {
    setIsGlobalLoading(isPending);
    return () => setIsGlobalLoading(false);
  }, [isPending, setIsGlobalLoading]);

  // Backend rule: default templates are master (tenant-less) templates, so keep
  // templateType and isDefault in sync. Only set when different to avoid watch loops.
  const handleValuesChange = (values, changedField, setValue) => {
    if (changedField === 'templateType') {
      const shouldBeDefault = values.templateType === 'master';
      if (!!values.isDefault !== shouldBeDefault) {
        setValue('isDefault', shouldBeDefault);
      }

      if (values.templateType === 'master' && values.tenantId) {
        setValue('tenantId', "");
      }
    }

    if (changedField === 'isDefault') {
      const templateType = values.isDefault ? 'master' : 'tenant';
      if (values.templateType !== templateType) {
        setValue('templateType', templateType);
      }

      if (values.isDefault && values.tenantId) {
        setValue('tenantId', "");
      }
    }

    // Backend rule: default = global template (no tenant), so the type decides isDefault
    if (changedField === 'templateType') {
      setValue('isDefault', values.templateType === 'master');
    }
  };

  const buildPayload = (formData) => {
    const { templateType, tenantId, ...rest } = formData;
    const body = stripEmailCodeFence(rest.body);

    return {
      ...rest,
      body,
      tenantId: templateType === 'tenant' ? tenantId : null,
      isDefault: templateType === 'master',
      plainTextBody: htmlToPlainText(body),
    };
  };

  const handleSubmit = async (formData) => {
    try {
      const payload = buildPayload(formData);

      if (isEditMode) {
        await updateTemplate({ body: payload }, {
          onSuccess: () => {
            if (isDetailPage && updateId) {
              queryClient.invalidateQueries({ queryKey: ["dynamic-email", updateId] });
            }
          }
        });
      } else {
        await createTemplate({ body: payload });
      }

      handleClose();
    } catch (error) {
      console.error("Form Submission Error:", error);
    }
  };

  const handleClose = () => {
    setUpdateId(null);
    closeModal();
  };

  return (
    <Modal
      isOpen={isTemplateModalOpen}
      onClose={handleClose}
      title={isEditMode ? "Update Email Template" : "Create Email Template"}
      subtitle={
        isEditMode
          ? "Update the information for this email template."
          : "Fill in the following information to create a new email template."
      }
    >
      {isFetching ? (
        <div className="py-10 text-center text-slate-500 font-medium">
          Loading template details...
        </div>
      ) : (
        <DynamicForm
          schema={emailTemplateSchema}
          fields={fieldsWithDynamicOptions}
          defaultValues={defaultValues}
          onValuesChange={handleValuesChange}
          onSubmit={handleSubmit}
          gridStyles="col-span-12 sm:col-span-6 lg:col-span-4"
          submitText={isEditMode ? "Update Template" : "Save Template"}
          isPending={isPending}
          leadingActions={(getValues) => <PreviewTemplateDialog getValues={getValues} />}
          extraActions={isEditMode ? (getValues) => <SendTestEmailDialog getValues={getValues} /> : undefined}
        />
      )}
    </Modal>
  );
};

export default ManageEmailTemplateModal;