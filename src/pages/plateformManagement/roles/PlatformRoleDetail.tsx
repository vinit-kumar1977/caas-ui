import { useEffect } from "react";
import Offcanvas from "@/components/common/Offcanvas";
import { notify } from "@/components/Notify";
import { Badge } from "@/components/ui/badge";
import DynamicForm from "@/components/common/DynamicForm";
import { useFetch } from "@/hooks/api";
import { getApiErrorMessage, getApiItem } from "../moduleFeatureResponse";
import { platformRoleCreateSchema } from "@/config/schemas/platformRoleSchemas";
import { platformRoleReadOnlyFormFields } from "@/config/formFields/platformRoleFormFields";

const PlatformRoleDetail = ({
  isOpen,
  onClose,
  roleId,
}) => {
  const {
    data: response,
    isLoading,
    error,
    isError,
  } = useFetch(
    "platform/roles",
    roleId,
    {},
    { enabled: Boolean(isOpen && roleId), staleTime: 0 },
  );
  useEffect(() => {
    if (isError) notify.error(getApiErrorMessage(error, "Failed to load platform role"));
  }, [isError, error]);

  const detail = getApiItem(response, "role");
  const role = detail?.role || detail;

  return (
    <Offcanvas
      open={isOpen}
      onClose={onClose}
      title={role?.name || "Platform role details"}
      subtitle={role?.code || ""}
      width="45%"
      loading={isLoading}
      audit={{ createdAt: role?.createdAt, updatedAt: role?.updatedAt }}
    >
      {isOpen && role && (
        <div className="space-y-5">
          <DynamicForm
            key={`platform-role-detail-${role.id}`}
            schema={platformRoleCreateSchema}
            fields={platformRoleReadOnlyFormFields}
            defaultValues={{
              code: role.code || "",
              name: role.name || "",
              status: role.status || "active",
              description: role.description || "",
            }}
            onSubmit={() => undefined}
            hideSubmit
          />
          <div>
            <Badge variant={role.isSystem ? "secondary" : "outline"}>
              {role.isSystem ? "System" : "Custom"}
            </Badge>
          </div>

        </div>
      )}
    </Offcanvas>
  );
};

export default PlatformRoleDetail;