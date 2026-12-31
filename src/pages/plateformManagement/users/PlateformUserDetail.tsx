import { useEffect } from "react";
import Offcanvas from "@/components/common/Offcanvas";
import { notify } from "@/components/Notify";
import DynamicForm from "@/components/common/DynamicForm";
import { useFetch } from "@/hooks/api";
import { getApiErrorMessage, getApiItem } from "../moduleFeatureResponse";
import { platformUserUpdateSchema } from "@/config/schemas/platformUserSchemas";
import { platformUserReadOnlyFormFields } from "@/config/formFields/platformUserFormFields";

const PlateformUserDetail = ({ isOpen, onClose, userId }) => {
  const {
    data: response,
    isLoading,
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

  return (
    <Offcanvas
      open={isOpen}
      onClose={onClose}
      title={user?.name || "Platform user details"}
      subtitle={user?.email || ""}
      width="40%"
      loading={isLoading}
      audit={{ createdAt: user?.createdAt, updatedAt: user?.updatedAt }}
    >
      {isOpen && user && (
        <div className="space-y-4">
          <DynamicForm
            key={`platform-user-detail-${user.id}`}
            schema={platformUserUpdateSchema}
            fields={platformUserReadOnlyFormFields}
            defaultValues={{
              email: user.email || "",
              name: user.name || "",
              phoneNumber: user.phoneNumber || "",
              profile: user.profile || "",
              status: user.status || "active",
            }}
            onSubmit={() => undefined}
            hideSubmit
          />
          <section className="grid grid-cols-1 gap-4 rounded-xl border border-border p-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted-foreground">Account type</p>
              <p className="mt-1 text-sm text-foreground">{user.isSuperUser ? "Super user" : "Platform user"}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Platform role</p>
              <p className="mt-1 text-sm text-foreground">{user.platformRole?.name || user.platformRoleId || "Not assigned"}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Last login</p>
              <p className="mt-1 text-sm text-foreground">
                {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : "Never"}
              </p>
            </div>
          </section>
        </div>
      )}
    </Offcanvas>
  );
};

export default PlateformUserDetail;