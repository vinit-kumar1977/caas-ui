import { useEffect } from "react";
import DynamicForm from "@/components/common/DynamicForm";
import Offcanvas from "@/components/common/Offcanvas";
import { notify } from "@/components/Notify";
import {
  userManagementFormFields,
  userManagementUpdateFormFields,
} from "@/config/formFields/userManagementFormFields";
import {
  userManagementCreateSchema,
  userManagementUpdateSchema,
} from "@/config/schemas/userManagementSchemas";
import { useCreate, useFetch, useUpdate } from "@/hooks/api";
import { getApiErrorMessage, getApiItem } from "../plateformManagement/moduleFeatureResponse";

interface ManageUserProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string | null;
}

const ManageUser = ({ isOpen, onClose, userId }: ManageUserProps) => {
  const isEditMode = Boolean(userId);
  const {
    data: response,
    isLoading: isFetching,
    error,
    isError,
  } = useFetch("users", userId, {}, { enabled: Boolean(isOpen && userId), staleTime: 0 });

  useEffect(() => {
    if (isError) notify.error(getApiErrorMessage(error, "Failed to load user"));
  }, [isError, error]);

  const user = getApiItem(response, "user");
  const { mutate: createUser, isPending: isCreating } = useCreate(
    "/users",
    "users",
    "User",
  );
  const { mutate: updateUser, isPending: isUpdating } = useUpdate({
    endpoint: `/users/${userId}`,
    queryKey: "users",
    moduleName: "User",
  });
  const isPending = isCreating || isUpdating;

  const handleSubmit = (values) => {
    const body = {
      ...values,
      ...(values.email ? { email: values.email.trim().toLowerCase() } : {}),
      phoneNumber: values.phoneNumber || null,
      profile: values.profile || null,
    };
    if (isEditMode) {
      delete body.email;
      updateUser({ body }, { onSuccess: onClose });
    } else {
      createUser({ body }, { onSuccess: onClose });
    }
  };

  const defaultValues = user
    ? {
        name: user.name || "",
        email: user.email || "",
        phoneNumber: user.phoneNumber || "",
        profile: user.profile || "",
        status: user.status || "active",
      }
    : {
        name: "",
        email: "",
        password: "",
        phoneNumber: "",
        profile: "",
        status: "active",
      };

  return (
    <Offcanvas
      open={isOpen}
      onClose={onClose}
      title={isEditMode ? "Edit user" : "Create user"}
      subtitle={isEditMode ? "Update user profile and status." : "Create a user account."}
      loading={Boolean(isEditMode && isFetching)}
      width="40%"
      audit={{ createdAt: user?.createdAt, updatedAt: user?.updatedAt }}
    >
      {isOpen && (!isEditMode || user) && (
        <DynamicForm
          key={userId || "new-user"}
          schema={isEditMode ? userManagementUpdateSchema : userManagementCreateSchema}
          fields={isEditMode ? userManagementUpdateFormFields : userManagementFormFields}
          defaultValues={defaultValues}
          onSubmit={handleSubmit}
          submitText={isEditMode ? "Save changes" : "Create user"}
          isPending={isPending}
        />
      )}
    </Offcanvas>
  );
};

export default ManageUser;
