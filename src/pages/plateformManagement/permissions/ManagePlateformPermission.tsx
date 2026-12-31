import { useEffect } from "react";
import DynamicForm from "@/components/common/DynamicForm";
import Offcanvas from "@/components/common/Offcanvas";
import { notify } from "@/components/Notify";
import {
  platformPermissionCreateFormFields,
  platformPermissionUpdateFormFields,
} from "@/config/formFields/platformPermissionFormFields";
import {
  platformPermissionCreateSchema,
  platformPermissionUpdateSchema,
} from "@/config/schemas/platformPermissionSchemas";
import { useCreate, useFetch, useUpdate } from "@/hooks/api";
import { useAccess } from "@/hooks/useAccess";
import { useCommon } from "@/context/CommonContext";
import { getApiErrorMessage, getApiItem } from "../moduleFeatureResponse";

const ManagePlateformPermission = () => {
  const { modalState, closeModal, setIsGlobalLoading, updateId } = useCommon();
  const { isSuperAdmin } = useAccess();
  const isOpen = modalState.isOpen && modalState.type === "PLATFORM_PERMISSION";
  const isEditMode = Boolean(updateId);
  const {
    data: response,
    isLoading: isFetching,
    error,
    isError,
  } = useFetch(
    "platform/permissions",
    updateId,
    {},
    { enabled: Boolean(updateId && isOpen), staleTime: 0 },
  );
  useEffect(() => {
    if (isError) notify.error(getApiErrorMessage(error, "Failed to load platform permission"));
  }, [isError, error]);

  const permission = getApiItem(response, "permission") || response?.data?.detail;
  const { mutate: createPermission, isPending: isCreating } = useCreate(
    "/platform/permissions",
    "platform/permissions",
    "Platform permission",
  );
  const { mutate: updatePermission, isPending: isUpdating } = useUpdate({
    endpoint: `/platform/permissions/${updateId}`,
    queryKey: "platform/permissions",
    moduleName: "Platform permission",
  });
  const isPending = isCreating || isUpdating;

  useEffect(() => {
    setIsGlobalLoading(isPending);
    return () => setIsGlobalLoading(false);
  }, [isPending, setIsGlobalLoading]);

  const handleSubmit = (formData) => {
    const body = { ...formData, description: formData.description || null };
    const options = { onSuccess: closeModal };
    if (isEditMode) {
      delete body.code;
      delete body.resource;
      delete body.action;
      delete body.isSystem;
      updatePermission({ body }, options);
    }
    else createPermission({ body }, options);
  };

  const defaultValues = permission
    ? {
        code: permission.code || "",
        resource: permission.resource || "",
        action: permission.action || "",
        isSystem: permission.isSystem ?? false,
        name: permission.name || "",
        description: permission.description || "",
        status: permission.status || "active",
      }
    : {
        code: "",
        name: "",
        resource: "",
        action: "",
        status: "active",
        isSystem: false,
        description: "",
      };

  return (
    <Offcanvas
      open={isOpen}
      onClose={closeModal}
      title={isEditMode ? "Edit platform permission" : "Create platform permission"}
      subtitle={isEditMode ? "Only name, status, and description can be changed." : "Permission creation is restricted to super admins."}
      loading={Boolean(isEditMode && isFetching)}
      width="40%"
      audit={{ createdAt: permission?.createdAt, updatedAt: permission?.updatedAt }}
    >
      {isOpen && (!isEditMode || permission) && (
        !isSuperAdmin ? (
          <p role="alert" className="rounded-lg border border-destructive/30 p-4 text-sm text-destructive">
            Only super admins can create or update platform permissions.
          </p>
        ) : permission?.isSystem ? (
          <p role="alert" className="rounded-lg border border-border p-4 text-sm text-muted-foreground">
            System platform permissions cannot be modified.
          </p>
        ) : (
          <DynamicForm
            key={updateId || "new-platform-permission"}
            schema={isEditMode ? platformPermissionUpdateSchema : platformPermissionCreateSchema}
            fields={isEditMode ? platformPermissionUpdateFormFields : platformPermissionCreateFormFields}
            defaultValues={defaultValues}
            onSubmit={handleSubmit}
            submitText={isEditMode ? "Save changes" : "Create permission"}
            isPending={isPending}
          />
        )
      )}
    </Offcanvas>
  );
};

export default ManagePlateformPermission;
