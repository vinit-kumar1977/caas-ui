 
import React, { useEffect } from 'react';
import DynamicForm from '@/components/common/DynamicForm';
import { useCommon } from '@/context/CommonContext';
import { useCreate, useUpdate, useFetch } from '@/hooks/api';
import { useQueryClient } from '@tanstack/react-query';
import {
  productCreateFormFields,
  productUpdateFormFields,
} from '@/config/formFields/productFormFields';
import {
  productCreateSchema,
  productUpdateSchema,
} from '@/config/schemas/productSchemas';
import Offcanvas from '@/components/common/Offcanvas';
 
const ProductsModal = () => {
  const queryClient = useQueryClient();
  const { modalState, closeModal, setIsGlobalLoading, updateId, setUpdateId } = useCommon();
 
  const isProductModalOpen = modalState.isOpen && modalState.type === 'PRODUCT';
 
  const isEditMode = !!updateId;
  const isDetailPage = modalState.data?.isDetailPage === true;
 
  const { data: fetchResponse, isLoading: isFetching } = useFetch(
    'products',
    updateId,
    {},
    { enabled: !!updateId && isProductModalOpen, staleTime: 0, refetchOnMount: 'always' }
  );
 
  const fetchedData = fetchResponse?.data?.detail || null;
  const formDefaultValues = isEditMode
    ? {
        name: fetchedData?.name || "",
        description: fetchedData?.description || "",
        logo: fetchedData?.logo || "",
        status: fetchedData?.status || "active",
        isPublic: fetchedData?.isPublic ?? false,
        settings: fetchedData?.settings || {},
      }
    : {
        name: "",
        code: "",
        subDomain: "",
        status: "active",
        isPublic: false,
        settings: {},
      };
 
  const { mutateAsync: createProduct, isPending: isCreating } = useCreate(
    '/products',
    'products',
    'Product',
    null,
    {
      enableCache: true,
      cacheListKey: 'products',
      responseItemKey: 'data.product',
      disableInvalidate: true
    }
  );
 
  const { mutateAsync: updateProduct, isPending: isUpdating } = useUpdate({
    endpoint: `/products/${updateId}`,
    queryKey: 'products',
    moduleName: 'Product',
    disableInvalidate: true,
    options: {
      enableCache: true,
      cacheListKey: 'products',
      responseItemKey: isDetailPage ? 'data.detail' : 'data.product',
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
      title={isEditMode ? "Update Product" : "Add Product"}
      subtitle={isEditMode ? "Update the information for this product." : "Fill in the following information to create a product."}
    >
      <DynamicForm
        schema={isEditMode ? productUpdateSchema : productCreateSchema}
        fields={isEditMode ? productUpdateFormFields : productCreateFormFields}
        defaultValues={formDefaultValues}
        onSubmit={handleSubmit}
        submitText={isEditMode ? "Update Product" : "Save Product"}
        isPending={isPending}
      />
    </Offcanvas>
  );
};
 
export default ProductsModal;