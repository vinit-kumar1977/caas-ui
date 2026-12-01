import React, { useEffect, useMemo } from 'react';
import DynamicForm from '@/components/common/DynamicForm';
import { useCommon } from '@/context/CommonContext';
import { useCreate, useUpdate, useFetch } from '@/hooks/api';
import { useQueryClient } from '@tanstack/react-query';
import useCustomFormFields from '@/hooks/useCustomFormFields';
import Offcanvas from '@/components/common/Offcanvas';
import { roleFormFields } from '@/config/formFields/access-management/roleFormFields';
import roleSchemas from '@/config/schemas/access-management/roleSchemas';

const ManageRoleModal = () => {
  const queryClient = useQueryClient();
  const { modalState, closeModal, setIsGlobalLoading, updateId, setUpdateId } = useCommon();

  const isRoleModalOpen = modalState.isOpen && modalState.type === 'ROLE';

  const isEditMode = !!updateId;

  const isDetailPage = modalState.data?.isDetailPage === true;
  const { toFormFields, toDefaultValues, buildCustomFieldsPayload } = useCustomFormFields('role');
  const customFormFields = toFormFields();

  const { data: fetchResponse, isLoading: isFetching } = useFetch(
    'roles',
    updateId,
    {},
    { enabled: !!updateId && isRoleModalOpen, staleTime: 0, refetchOnMount: 'always' }
  );

  const fetchedData = fetchResponse?.data?.detail || null;

  const isWorkflowLocked = ['draft', 'rejected'].includes(
    String(fetchedData?.status || '').toLowerCase()
  );

  const fields = useMemo(
    () =>
      roleFormFields.map((f) =>
        f.name === 'status' && isWorkflowLocked
          ? { ...f, options: roleWorkflowStatusOptions, disabled: true }
          : f
      ),
    [isWorkflowLocked]
  );

  const { mutateAsync: createRole, isPending: isCreating } = useCreate(
    '/roles',
    'roles',
    'Role',
    null,
    {
      enableCache: true,
      cacheListKey: 'roles',
      responseItemKey: 'data.role',
      disableInvalidate: true
    }
  );

  const { mutateAsync: updateRole, isPending: isUpdating } = useUpdate({
    endpoint: `/roles/${updateId}`,
    queryKey: 'roles',
    moduleName: 'Role',
    disableInvalidate: true,
    options: {
      enableCache: true,
      cacheListKey: 'roles',
      responseItemKey: isDetailPage ? 'data.detail' : 'data.role',
      idKey: 'id',

    }
  });

  const isPending = isCreating || isUpdating;

  useEffect(() => {
    setIsGlobalLoading(isPending);
    return () => setIsGlobalLoading(false);
  }, [isPending, setIsGlobalLoading]);

  const allFields = useMemo(() => {
    return [...fields, ...customFormFields];
  }, [fields, customFormFields]);

  const defaultValues = useMemo(() => {
    const customDefaults = toDefaultValues(fetchedData);
    if (!isEditMode) return { status: 'active', ...customDefaults };
    return { ...(fetchedData || {}), ...customDefaults };
  }, [isEditMode, fetchedData, toDefaultValues]);

  const handleSubmit = async (formData) => {
    try {
      const customFields = buildCustomFieldsPayload(formData, fetchedData);
      const payload = {
        name: formData.name,
        slug: formData.slug,
        status: formData.status || 'active',
      };
      if (customFields && Object.keys(customFields).length > 0) {
        payload.customFieldValues = customFields;
      }

      if (isEditMode) {
        await updateRole({ body: payload }, {
          onSuccess: () => {
            if (isDetailPage && updateId) {
              queryClient.invalidateQueries({ queryKey: ["roles", updateId] });
            }
          }
        });
      } else {
        await createRole({ body: payload });
        queryClient.invalidateQueries({ queryKey: ["roles"] });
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
      open={isRoleModalOpen}
      onClose={handleClose}
      title={isEditMode ? "Update Role" : "Add Role"}
      subtitle={isEditMode ? "Update the information for this role." : "Fill in the following information to create a new role."}
      width="30%"
      side={isEditMode ? "left" : "right"}
      loading={isFetching}
      audit={{
        createdAt: fetchedData?.createdAt,
        updatedAt: fetchedData?.updatedAt,
      }}
    >
      <DynamicForm key={fetchedData?.id ? `edit-${fetchedData.id}` : `new-${customFormFields.length}`}
        schema={roleSchemas}
        fields={allFields}
        defaultValues={defaultValues}
        onSubmit={handleSubmit}
        submitText={isEditMode ? "Update Role" : "Save Role"}
        isPending={isPending}
      />
    </Offcanvas>
  );
};

export default ManageRoleModal;