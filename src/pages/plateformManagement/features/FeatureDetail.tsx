import { useEffect } from "react";
import DynamicForm from "@/components/common/DynamicForm";
import Offcanvas from "@/components/common/Offcanvas";
import { featureCatalogReadOnlyFormFields } from "@/config/formFields/featureCatalogFormFields";
import { featureCatalogSchemas } from "@/config/schemas/featureCatalogSchemas";
import { notify } from "@/components/Notify";
import { useFetch } from "@/hooks/api";
import { getApiErrorMessage, getApiItem } from "../moduleFeatureResponse";

const FeatureDetail = ({ isOpen, onClose, featureId }) => {
  const {
    data: response,
    isLoading,
    error,
    isError,
  } = useFetch(
    "feature-catalogs",
    featureId,
    {},
    { enabled: Boolean(isOpen && featureId), staleTime: 0 },
  );

  useEffect(() => {
    if (isError) {
      notify.error(
        getApiErrorMessage(error, "Failed to load feature catalog"),
      );
    }
  }, [isError, error]);

  const feature =
    getApiItem(response, "featureCatalog") ||
    response?.item?.detail ||
    response?.data?.detail;

  return (
    <Offcanvas
      open={isOpen}
      onClose={onClose}
      title="Feature catalog details"
      width="50%"
      loading={isLoading}
      audit={{ createdAt: feature?.createdAt, updatedAt: feature?.updatedAt }}
    >
      {isOpen && feature && (
        <DynamicForm
          key={`feature-detail-${feature.id}`}
          schema={featureCatalogSchemas}
          fields={featureCatalogReadOnlyFormFields}
          defaultValues={{
            ...feature,
            featureType: feature.featureType || "access",
            status: feature.status || "active",
            isSystem: feature.isSystem ?? false,
            features: feature.features || {},
          }}
          onSubmit={() => undefined}
          hideSubmit
        />
      )}
    </Offcanvas>
  );
};

export default FeatureDetail;