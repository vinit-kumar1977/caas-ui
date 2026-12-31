import DynamicForm from "@/components/common/DynamicForm";
import Offcanvas from "@/components/common/Offcanvas";
import {
  moduleCreateFormFields,
  moduleUpdateFormFields,
} from "@/config/formFields/moduleFormFields";
import { moduleSchemas } from "@/config/schemas/moduleSchemas";
import { useCreate, useFetch, useUpdate } from "@/hooks/api";
import { notify } from "@/components/Notify";
import { getApiErrorMessage, getApiItem } from "../moduleFeatureResponse";
import { useEffect } from "react";

const ManageModule = ({ isOpen, onClose, moduleId }) => {
  const { data: response, isLoading, error, isError } = useFetch(
    "modules",
    moduleId,
    {},
    { enabled: Boolean(isOpen && moduleId), staleTime: 0 },
  );
  useEffect(() => {
    if (isError) notify.error(getApiErrorMessage(error, "Failed to load module"));
  }, [isError, error]);
  const module = getApiItem(response, "module") || response?.item?.detail || response?.data?.detail;
  const { mutate: createModule, isPending: isCreating } = useCreate(
    "/modules",
    "modules",
    "Module",
  );
  const { mutate: updateModule, isPending: isUpdating } = useUpdate({
    endpoint: `/modules/${moduleId}`,
    queryKey: "modules",
    moduleName: "Module",
  });

  const handleSubmit = (formData) => {
    const body = {
      ...formData,
      description: formData.description || null,
      icon: formData.icon || null,
    };
    const options = { onSuccess: onClose };
    if (moduleId) updateModule({ body }, options);
    else createModule({ body }, options);
  };

  return (
    <Offcanvas
      open={isOpen}
      onClose={onClose}
      title={moduleId ? "Edit module" : "Create module"}
      subtitle="Configure the platform module and its routing metadata."
      loading={Boolean(moduleId && isLoading)}
      width="50%"
      side="right"
      audit={{ createdAt: module?.createdAt, updatedAt: module?.updatedAt }}
    >
      {isOpen && (!moduleId || module) && (
        <DynamicForm
          key={moduleId || "new-module"}
          schema={moduleSchemas}
          fields={moduleId ? moduleUpdateFormFields : moduleCreateFormFields}
          defaultValues={module || { status: "active", sortOrder: 0, settings: {} }}
          onSubmit={handleSubmit}
          submitText={moduleId ? "Save changes" : "Create module"}
          isPending={isCreating || isUpdating}
        />
      )}
    </Offcanvas>
  );
};

export default ManageModule;
