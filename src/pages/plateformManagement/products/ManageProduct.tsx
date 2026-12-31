import { useEffect } from "react";
import DynamicForm from "@/components/common/DynamicForm";
import Offcanvas from "@/components/common/Offcanvas";
import { notify } from "@/components/Notify";
import {
  productCreateFormFields,
  productUpdateFormFields,
} from "@/config/formFields/productFormFields";
import {
  productCreateSchema,
  productUpdateSchema,
} from "@/config/schemas/productSchemas";
import { useCreate, useFetch, useUpdate } from "@/hooks/api";
import { getApiErrorMessage, getApiItem } from "../moduleFeatureResponse";

const ManageProduct = ({ isOpen, onClose, productId }) => {
  const {
    data: response,
    isLoading,
    error,
    isError,
  } = useFetch(
    "products",
    productId,
    {},
    { enabled: Boolean(isOpen && productId), staleTime: 0 },
  );
  useEffect(() => {
    if (isError) notify.error(getApiErrorMessage(error, "Failed to load product"));
  }, [isError, error]);

  const product = getApiItem(response, "product") || response?.item?.detail || response?.data?.detail;
  const { mutate: createProduct, isPending: isCreating } = useCreate(
    "/products",
    "products",
    "Product",
  );
  const { mutate: updateProduct, isPending: isUpdating } = useUpdate({
    endpoint: `/products/${productId}`,
    queryKey: "products",
    moduleName: "Product",
  });

  const handleSubmit = (formData) => {
    const body = { ...formData, description: formData.description || null, logo: formData.logo || null };
    const options = { onSuccess: onClose };
    if (productId) {
      delete body.code;
      delete body.subDomain;
      updateProduct({ body }, options);
    }
    else createProduct({ body }, options);
  };

  return (
    <Offcanvas
      open={isOpen}
      onClose={onClose}
      title={productId ? "Edit product" : "Create product"}
      subtitle="Configure product identity, visibility, and settings."
      loading={Boolean(productId && isLoading)}
      width="50%"
      audit={{ createdAt: product?.createdAt, updatedAt: product?.updatedAt }}
    >
      {isOpen && (!productId || product) && (
        <DynamicForm
          key={productId || "new-product"}
          schema={productId ? productUpdateSchema : productCreateSchema}
          fields={productId ? productUpdateFormFields : productCreateFormFields}
          defaultValues={product
            ? {
                name: product.name || "",
                code: product.code || "",
                subDomain: product.subDomain || "",
                description: product.description || "",
                logo: product.logo || "",
                status: product.status || "active",
                isPublic: product.isPublic ?? false,
                settings: product.settings || {},
              }
            : {
                name: "",
                code: "",
                subDomain: "",
                status: "active",
                isPublic: false,
                settings: {},
              }}
          onSubmit={handleSubmit}
          submitText={productId ? "Save changes" : "Create product"}
          isPending={isCreating || isUpdating}
        />
      )}
    </Offcanvas>
  );
};

export default ManageProduct;