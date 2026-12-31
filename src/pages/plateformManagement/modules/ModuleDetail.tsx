import { useEffect } from "react";
import DynamicForm from "@/components/common/DynamicForm";
import Offcanvas from "@/components/common/Offcanvas";
import { moduleReadOnlyFormFields } from "@/config/formFields/moduleFormFields";
import { moduleSchemas } from "@/config/schemas/moduleSchemas";
import { useFetch } from "@/hooks/api";
import { notify } from "@/components/Notify";
import {
  getApiErrorMessage,
  getApiItem,
} from "../moduleFeatureResponse";

const ModuleDetail = ({
  isOpen,
  onClose,
  moduleId,
}) => {
  const {
    data: response,
    isLoading,
    error,
    isError,
  } = useFetch(
    "modules",
    moduleId,
    {},
    { enabled: Boolean(isOpen && moduleId), staleTime: 0 },
  );
  useEffect(() => {
    if (isError) notify.error(getApiErrorMessage(error, "Failed to load module"));
  }, [isError, error]);

  const module =
    getApiItem(response, "module") ||
    response?.item?.detail ||
    response?.data?.detail;
  return (
    <Offcanvas
      open={isOpen}
      onClose={onClose}
      title="Module details"
      width="50%"
      loading={isLoading}
      audit={{ createdAt: module?.createdAt, updatedAt: module?.updatedAt }}
    >
      {isOpen && module && (
        <div className="space-y-5">
          <DynamicForm
            key={`module-detail-${module.id}`}
            schema={moduleSchemas}
            fields={moduleReadOnlyFormFields}
            defaultValues={{
              ...module,
              sortOrder: module.sortOrder ?? 0,
              settings: module.settings || {},
            }}
            onSubmit={() => undefined}
            hideSubmit
          />
        </div>
      )}
    </Offcanvas>
  );
};

export default ModuleDetail;