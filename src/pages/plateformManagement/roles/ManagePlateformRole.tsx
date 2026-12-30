 
import React, { useEffect, useState } from 'react';
import DynamicForm from '@/components/common/DynamicForm';
import { useCommon } from '@/context/CommonContext';
import { useCreate, useUpdate, useFetch } from '@/hooks/api';
import { useQueryClient } from '@tanstack/react-query';
import { productFormFields } from '@/config/formFields/productFormFields';
import { productSchemas } from '@/config/schemas/productSchemas';
import Offcanvas from '@/components/common/Offcanvas';
 
const ManagePlateformRole = () => {
  const queryClient = useQueryClient();
  const { modalState, closeModal, setIsGlobalLoading, updateId, setUpdateId } = useCommon();
  const isProductModalOpen = modalState.isOpen && modalState.type === 'PLATFORM_ROLE';
  const isEditMode = !!updateId;
  const isDetailPage = modalState.data?.isDetailPage === true;
 
  const { data: fetchResponse, isLoading: isFetching } = useFetch(
    'platform-roles',
    updateId,
    {},
    { enabled: !!updateId && isProductModalOpen, staleTime: 0, refetchOnMount: 'always' }
  );
 
  const fetchedData = fetchResponse?.data?.detail || null;
 
  const { mutateAsync: createProduct, isPending: isCreating } = useCreate(
    '/platform-roles',
    'platform-roles',
    'Platform Role',
    null,
    {
      enableCache: true,
      cacheListKey: 'platform-roles',
      responseItemKey: 'data.platform-role',
      disableInvalidate: true
    }
  );
 
  const { mutateAsync: updateProduct, isPending: isUpdating } = useUpdate({
    endpoint: `/platform-roles/${updateId}`,
    queryKey: 'platform-roles',
    moduleName: 'Platform Role',
    disableInvalidate: true,
    options: {
      enableCache: true,
      cacheListKey: 'platform-roles',
      responseItemKey: isDetailPage ? 'data.detail' : 'data.platform-role',
      idKey: 'id',
     
    }
  });
 
  const isPending = isCreating || isUpdating;
 
  useEffect(() => {
    setIsGlobalLoading(isPending);
    return () => setIsGlobalLoading(false);
  }, [isPending, setIsGlobalLoading]);
 
  const handleSubmit = async (formData) => {
    try {
      if (isEditMode) {
        await updateProduct({ body: formData }, {
          onSuccess: () => {
            if (isDetailPage && updateId) {
              queryClient.invalidateQueries({ queryKey: ["products", updateId] });
            }
          }
        });
      } else {
        await createProduct({ body: formData });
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
      open={isProductModalOpen}
      onClose={handleClose} 
      side={isEditMode ? "left" : "right"}
      loading={isFetching}
      audit={{
            createdAt: fetchedData?.createdAt,
            updatedAt: fetchedData?.updatedAt,
      }}
      title={isEditMode ? "Update Platform Role" : "Add Platform Role"}
      subtitle={isEditMode ? "Update the information for this platform role." : "Fill in the following information to create a platform role."}
    >
      <DynamicForm
        schema={productSchemas}
        fields={productFormFields}
        defaultValues={isEditMode ? fetchedData : null}
        onSubmit={handleSubmit}
        submitText={isEditMode ? "Update Platform Role" : "Save Platform Role"}
        isPending={isPending}
      />
    </Offcanvas>
  );
};
 
export default ManagePlateformRole;