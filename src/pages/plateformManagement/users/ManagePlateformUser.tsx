import { useEffect } from "react";
import DynamicForm from "@/components/common/DynamicForm";
import Offcanvas from "@/components/common/Offcanvas";
import { notify } from "@/components/Notify";
import {
  platformUserCreateFormFields,
  platformUserUpdateFormFields,
} from "@/config/formFields/platformUserFormFields";
import {
  platformUserCreateSchema,
  platformUserUpdateSchema,
} from "@/config/schemas/platformUserSchemas";
import { useCreate, useFetch, useUpdate } from "@/hooks/api";
import { getApiErrorMessage, getApiItem } from "../moduleFeatureResponse";

const ManagePlateformUser = ({ isOpen, onClose, userId }) => {
  const isEditMode = Boolean(userId);
  const {
    data: response,
    isLoading: isFetching,
    error,
    isError,
  } = useFetch(
    "platform/users",
    userId,
    {},
    { enabled: Boolean(isOpen && userId), staleTime: 0 },
  );

  useEffect(() => {
    if (isError) notify.error(getApiErrorMessage(error, "Failed to load platform user"));
  }, [isError, error]);

  const user = getApiItem(response, "user");
  const { mutate: createUser, isPending: isCreating } = useCreate(
    "/platform/users",
    "platform/users",
    "Platform user",
  );
  const { mutate: updateUser, isPending: isUpdating } = useUpdate({
    endpoint: `/platform/users/${userId}`,
    queryKey: "platform/users",
    moduleName: "Platform user",
  });
  const isPending = isCreating || isUpdating;

  const handleSubmit = (formData) => {
    const body = {
      ...formData,
      ...(formData.email ? { email: formData.email.trim().toLowerCase() } : {}),
      phoneNumber: formData.phoneNumber || null,
      profile: formData.profile || null,
    };
    const options = { onSuccess: onClose };
    if (isEditMode) {
      delete body.email;
      updateUser({ body }, options);
    }
    else createUser({ body }, options);
  };

  const defaultValues = user
    ? {
        email: user.email || "",
        name: user.name || "",
        phoneNumber: user.phoneNumber || "",
        profile: user.profile || "",
        status: user.status || "active",
      }
    : {
        email: "",
        name: "",
        password: "",
        phoneNumber: "",
        profile: "",
        status: "active",
      };

  return (
    <Offcanvas
      open={isOpen}
      onClose={onClose}
      title={isEditMode ? "Edit platform user" : "Create platform user"}
      subtitle={isEditMode ? "Update platform user profile and status." : "Create a platform-scoped user account."}
      loading={Boolean(isEditMode && isFetching)}
      width="40%"
      audit={{ createdAt: user?.createdAt, updatedAt: user?.updatedAt }}
    >
      {isOpen && (!isEditMode || user) && (
        <DynamicForm
          key={userId || "new-platform-user"}
          schema={isEditMode ? platformUserUpdateSchema : platformUserCreateSchema}
          fields={isEditMode ? platformUserUpdateFormFields : platformUserCreateFormFields}
          defaultValues={defaultValues}
          onSubmit={handleSubmit}
          submitText={isEditMode ? "Save changes" : "Create user"}
          isPending={isPending}
        />
      )}
    </Offcanvas>
  );
};

export default ManagePlateformUser;