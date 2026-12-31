import { useEffect } from "react";
import Offcanvas from "@/components/common/Offcanvas";
import { notify } from "@/components/Notify";
import DynamicForm from "@/components/common/DynamicForm";
import { useFetch } from "@/hooks/api";
import { getApiErrorMessage, getApiItem } from "../moduleFeatureResponse";
import { productCreateSchema } from "@/config/schemas/productSchemas";
import { productReadOnlyFormFields } from "@/config/formFields/productFormFields";

const ProductDetail = ({ isOpen, onClose, productId }) => {
  const {
    data: productResponse,
    isLoading: isLoadingProduct,
    error: productError,
    isError: isProductError,
  } = useFetch(
    "products",
    productId,
    {},
    { enabled: Boolean(isOpen && productId), staleTime: 0 },
  );
  useEffect(() => {
    if (isProductError) notify.error(getApiErrorMessage(productError, "Failed to load product"));
  }, [isProductError, productError]);

  const product = getApiItem(productResponse, "product") || productResponse?.item?.detail || productResponse?.data?.detail;

  return (
    <Offcanvas
      open={isOpen}
      onClose={onClose}
      title={product?.name || "Product details"}
      subtitle={product?.code || ""}
      width="55%"
      loading={isLoadingProduct}
      audit={{ createdAt: product?.createdAt, updatedAt: product?.updatedAt }}
    >
      {isOpen && product && (
        <div className="space-y-6">
          <DynamicForm
            key={`product-detail-${product.id}`}
            schema={productCreateSchema}
            fields={productReadOnlyFormFields}
            defaultValues={{
              code: product.code || "",
              name: product.name || "",
              subDomain: product.subDomain || "",
              description: product.description || "",
              logo: product.logo || "",
              status: product.status || "draft",
              isPublic: product.isPublic ?? false,
              settings: product.settings || {},
            }}
            onSubmit={() => undefined}
            hideSubmit
          />
        </div>
      )}
    </Offcanvas>
  );
};

export default ProductDetail;