import { useEffect } from "react";
import Offcanvas from "@/components/common/Offcanvas";
import { notify } from "@/components/Notify";
import { Badge } from "@/components/ui/badge";
import DynamicForm from "@/components/common/DynamicForm";
import { useFetch } from "@/hooks/api";
import { getApiErrorMessage, getApiItem } from "../moduleFeatureResponse";
import { platformPermissionCreateSchema } from "@/config/schemas/platformPermissionSchemas";
import { platformPermissionReadOnlyFormFields } from "@/config/formFields/platformPermissionFormFields";

const PlateformPermissionDetail = ({ isOpen, onClose, permissionId }) => {
  const {
    data: response,
    isLoading,
    error,
    isError,
  } = useFetch(
    "platform/permissions",
    permissionId,
    {},
    { enabled: Boolean(isOpen && permissionId), staleTime: 0 },
  );
  useEffect(() => {
    if (isError) notify.error(getApiErrorMessage(error, "Failed to load platform permission"));
  }, [isError, error]);

  const permission = getApiItem(response, "permission") || response?.data?.detail;

  return (
    <Offcanvas
      open={isOpen}
      onClose={onClose}
      title={permission?.name || "Platform permission details"}
      subtitle={permission?.code || ""}
      width="40%"
      loading={isLoading}
      audit={{ createdAt: permission?.createdAt, updatedAt: permission?.updatedAt }}
    >
      {isOpen && permission && (
        <div className="space-y-5">
          <DynamicForm
            key={`platform-permission-detail-${permission.id}`}
            schema={platformPermissionCreateSchema}
            fields={platformPermissionReadOnlyFormFields}
            defaultValues={{
              code: permission.code || "",
              name: permission.name || "",
              resource: permission.resource || "",
              action: permission.action || "",
              status: permission.status || "active",
              isSystem: permission.isSystem ?? false,
              description: permission.description || "",
            }}
            onSubmit={() => undefined}
            hideSubmit
          />
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={permission.isSystem ? "secondary" : "outline"}>
              {permission.isSystem ? "System" : "Custom"}
            </Badge>
          </div>
          {permission.isSystem && (
            <p className="rounded-lg border border-border p-3 text-sm text-muted-foreground">
              System platform permissions cannot be modified or deleted.
            </p>
          )}
        </div>
      )}
    </Offcanvas>
  );
};

export default PlateformPermissionDetail;