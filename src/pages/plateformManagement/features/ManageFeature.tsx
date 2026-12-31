import DynamicForm from "@/components/common/DynamicForm";
import Offcanvas from "@/components/common/Offcanvas";
import { featureCatalogFormFields } from "@/config/formFields/featureCatalogFormFields";
import { featureCatalogSchemas } from "@/config/schemas/featureCatalogSchemas";
import { useCreate, useFetch, useUpdate } from "@/hooks/api";
import { notify } from "@/components/Notify";
import { getApiErrorMessage, getApiItem } from "../moduleFeatureResponse";
import { useEffect } from "react";

const ManageFeature = ({ isOpen, onClose, featureId }) => {
  const { data: response, isLoading, error, isError } = useFetch(
    "feature-catalogs",
    featureId,
    {},
    { enabled: Boolean(isOpen && featureId), staleTime: 0 },
  );
  useEffect(() => {
    if (isError) notify.error(getApiErrorMessage(error, "Failed to load feature catalog"));
  }, [isError, error]);
  const feature = getApiItem(response, "featureCatalog") || response?.item?.detail || response?.data?.detail;
  const { mutate: createFeature, isPending: isCreating } = useCreate(
    "/feature-catalogs",
    "feature-catalogs",
    "Feature catalog",
  );
  const { mutate: updateFeature, isPending: isUpdating } = useUpdate({
    endpoint: `/feature-catalogs/${featureId}`,
    queryKey: "feature-catalogs",
    moduleName: "Feature catalog",
  });

  const handleSubmit = (formData) => {
    const body = {
      ...formData,
      description: formData.description || null,
    };
    const options = { onSuccess: onClose };
    if (featureId) updateFeature({ body }, options);
    else createFeature({ body }, options);
  };

  return (
    <Offcanvas
      open={isOpen}
      onClose={onClose}
      title={featureId ? "Edit feature catalog" : "Create feature catalog"}
      subtitle="Define a reusable feature and its configuration."
      loading={Boolean(featureId && isLoading)}
      width="50%"
      side="right"
      audit={{ createdAt: feature?.createdAt, updatedAt: feature?.updatedAt }}
    >
      {isOpen && (!featureId || feature) && (
        <DynamicForm
          key={featureId || "new-feature"}
          schema={featureCatalogSchemas}
          fields={featureCatalogFormFields}
          defaultValues={feature || {
            featureType: "access",
            status: "active",
            isSystem: false,
            features: {},
          }}
          onSubmit={handleSubmit}
          submitText={featureId ? "Save changes" : "Create feature"}
          isPending={isCreating || isUpdating}
        />
      )}
    </Offcanvas>
  );
};

export default ManageFeature;
