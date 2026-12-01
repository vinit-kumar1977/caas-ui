import React, { useEffect, useMemo } from 'react';
import DynamicForm from '@/components/common/DynamicForm';
import { useCommon } from '@/context/CommonContext';
import { useCreate, useUpdate, useFetch } from '@/hooks/api';
import { useQueryClient } from '@tanstack/react-query';
import { useSelectOptions } from '@/hooks/useInfiniteOptions/useSelectOptions';
import { tenantSchemas } from '@/config/schemas/core-module/tenantSchemas';
import { tenantFormFields } from '@/config/formFields/core-module/tenantFormFields';
import Offcanvas from '@/components/common/Offcanvas';

const ManageTenantModal = () => {
  const queryClient = useQueryClient();
  const { modalState, closeModal, setIsGlobalLoading, updateId, setUpdateId } = useCommon();

  const isTenantModalOpen = modalState.isOpen && modalState.type === 'TENANT';
  const isEditMode = !!updateId;
  const isDetailPage = modalState.data?.isDetailPage === true;

  const { data: fetchResponse, isLoading: isFetching } = useFetch(
    'tenants',
    updateId,
    {},
    { enabled: !!updateId && isTenantModalOpen, staleTime: 0, refetchOnMount: 'always' }
  );

  const fetchedData = fetchResponse?.data?.detail || null;

  const defaultFormValues = useMemo(() => {
    if (!fetchedData) return {};

    const data = { ...fetchedData, phone: fetchedData.phone ?? '' };

    if (data.products && Array.isArray(data.products)) {
      data.productIds = data.products
        .filter(product => product !== null)
        .map(product => product.id);
    }

    return data;
  }, [fetchedData]);

  const selectedProducts = useMemo(
    () => (isEditMode && fetchedData?.products
      ? fetchedData.products.filter((p) => p !== null).map((p) => ({ label: p.name, value: p.id }))
      : []),
    [isEditMode, fetchedData],
  );
  const productSelect = useSelectOptions(`products/list`, { limit: 10 }, {
    enabled: isTenantModalOpen,
    dataKey: "data.products",
    searchKey: "search",
    staleTime: 0,
    selected: selectedProducts,
  });

  const fieldsWithDynamicOptions = useMemo(() => {
    return tenantFormFields.map((field) => {
      let modifiedField = { ...field };

      if (modifiedField.name === 'productIds') {
        modifiedField = { ...modifiedField, ...productSelect.fieldProps };
      }

      if (isEditMode && ['email', 'username', 'password', 'subDomain'].includes(modifiedField.name)) {
        modifiedField.disabled = true;
        modifiedField.readOnly = true;
      }

      return modifiedField;
    });
  }, [productSelect.fieldProps, isEditMode]);

  const { mutateAsync: createTenant, isPending: isCreating } = useCreate(
    '/tenants', 'tenants', 'Tenant', null,
    { enableCache: true, cacheListKey: 'tenants', responseItemKey: 'data.tenant', disableInvalidate: true }
  );

  const { mutateAsync: updateTenant, isPending: isUpdating } = useUpdate({
    endpoint: `/tenants/${updateId}`,
    queryKey: 'tenants',
    moduleName: 'Tenant',
    disableInvalidate: true,
    options: {
      enableCache: true,
      cacheListKey: 'tenants',
      responseItemKey: isDetailPage ? 'data.detail' : 'data.tenant',
    }
  });

  const isPending = isCreating || isUpdating;

  useEffect(() => {
    setIsGlobalLoading(isPending);
    return () => setIsGlobalLoading(false);
  }, [isPending, setIsGlobalLoading]);

  const handleSubmit = async (formData) => {
    try {
      const payload = {
        productIds: formData.productIds,
        name: formData.name,
        email: formData.email,
        phone: formData.phone?.trim() || '',
        subDomain: formData.subDomain,
        status: formData.status
      };

      if (isEditMode) {
        await updateTenant({ body: payload }, {
          onSuccess: () => {
            if (isDetailPage && updateId) {
              queryClient.invalidateQueries({ queryKey: ["tenants", updateId] });
            }
          }
        });
      } else {
        await createTenant({ body: payload });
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
    <Offcanvas
      open={isTenantModalOpen}
      onClose={handleClose}
      side={isEditMode ? "left" : "right"}
      width='50%'
      title={isEditMode ? "Update Tenant" : "Add Tenant"}
      subtitle={isEditMode ? "Update the information for this tenant." : "Fill in the following information to create a tenant."}
      loading={isFetching}
      audit={{
        createdAt: fetchedData?.createdAt,
        updatedAt: fetchedData?.updatedAt,
      }}
    >
      <DynamicForm
        schema={tenantSchemas}
        fields={fieldsWithDynamicOptions}
        defaultValues={defaultFormValues}
        onSubmit={handleSubmit}
        submitText={isEditMode ? "Update Tenant" : "Save Tenant"}
        isPending={isPending}
      />
    </Offcanvas>
  );
};

export default ManageTenantModal;