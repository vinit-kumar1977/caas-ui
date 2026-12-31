import { useEffect } from "react";
import DynamicForm from "@/components/common/DynamicForm";
import Offcanvas from "@/components/common/Offcanvas";
import { notify } from "@/components/Notify";
import {
  platformRoleCreateFormFields,
  platformRoleUpdateFormFields,
} from "@/config/formFields/platformRoleFormFields";
import {
  platformRoleCreateSchema,
  platformRoleUpdateSchema,
} from "@/config/schemas/platformRoleSchemas";
import { useCreate, useFetch, useUpdate } from "@/hooks/api";
import { useCommon } from "@/context/CommonContext";
import { getApiErrorMessage, getApiItem } from "../moduleFeatureResponse";

const ManagePlateformRole = () => {
  const { modalState, closeModal, setIsGlobalLoading, updateId } = useCommon();
  const isOpen = modalState.isOpen && modalState.type === "PLATFORM_ROLE";
  const isEditMode = Boolean(updateId);
  const {
    data: response,
    isLoading: isFetching,
    error,
    isError,
  } = useFetch(
    "platform/roles",
    updateId,
    {},
    { enabled: Boolean(updateId && isOpen), staleTime: 0 },
  );
  useEffect(() => {
    if (isError) notify.error(getApiErrorMessage(error, "Failed to load platform role"));
  }, [isError, error]);

  const roleDetail = getApiItem(response, "role");
  const role = roleDetail?.role || roleDetail || response?.data?.detail;
  const { mutate: createRole, isPending: isCreating } = useCreate(
    "/platform/roles",
    "platform/roles",
    "Platform role",
  );
  const { mutate: updateRole, isPending: isUpdating } = useUpdate({
    endpoint: `/platform/roles/${updateId}`,
    queryKey: "platform/roles",
    moduleName: "Platform role",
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
      updateRole({ body }, options);
    }
    else createRole({ body }, options);
  };

  const defaultValues = role
    ? {
        code: role.code || "",
        name: role.name || "",
        description: role.description || "",
        status: role.status || "active",
      }
    : { code: "", name: "", description: "", status: "active" };

  return (
    <Offcanvas
      open={isOpen}
      onClose={closeModal}
      title={isEditMode ? "Edit platform role" : "Create platform role"}
      subtitle={isEditMode ? "Update the custom role details." : "Create a custom platform role."}
      loading={Boolean(isEditMode && isFetching)}
      width="35%"
      audit={{ createdAt: role?.createdAt, updatedAt: role?.updatedAt }}
    >
      {isOpen && (!isEditMode || role) && (
        role?.isSystem ? (
          <p role="alert" className="rounded-lg border border-border p-4 text-sm text-muted-foreground">
            System platform roles cannot be modified.
          </p>
        ) : (
          <DynamicForm
            key={updateId || "new-platform-role"}
            schema={isEditMode ? platformRoleUpdateSchema : platformRoleCreateSchema}
            fields={isEditMode ? platformRoleUpdateFormFields : platformRoleCreateFormFields}
            defaultValues={defaultValues}
            onSubmit={handleSubmit}
            submitText={isEditMode ? "Save changes" : "Create role"}
            isPending={isPending}
          />
        )
      )}
    </Offcanvas>
  );
};

export default ManagePlateformRole;
