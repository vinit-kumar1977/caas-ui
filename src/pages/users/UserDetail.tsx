import { useEffect } from "react";
import { useFetch } from "@/hooks/api";
import Offcanvas from "@/components/common/Offcanvas";
import { notify } from "@/components/Notify";
import { getApiErrorMessage, getApiItem } from "../plateformManagement/moduleFeatureResponse";

interface UserDetailProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string | null;
}

const UserDetail = ({ isOpen, onClose, userId }: UserDetailProps) => {
  const { data, isLoading, error, isError } = useFetch(
    "users",
    userId,
    {},
    { enabled: Boolean(isOpen && userId) },
  );
  const user = getApiItem(data, "user");

  useEffect(() => {
    if (isError) notify.error(getApiErrorMessage(error, "Failed to load user details"));
  }, [isError, error]);

  return (
    <Offcanvas
      open={isOpen}
      onClose={onClose}
      title="User details"
      subtitle={user?.name || ""}
      loading={isLoading}
      width="40%"
    >
      {user && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[
            ["Full name", user.name],
            ["Email", user.email],
            ["Phone number", user.phoneNumber],
            ["Status", user.status],
            ["Profile URL", user.profile],
          ].map(([label, value]) => (
            <div key={label} className="min-w-0 space-y-1">
              <p className="text-xs font-medium text-muted-foreground">{label}</p>
              <p className="break-words text-sm text-foreground">{value || "-"}</p>
            </div>
          ))}
        </div>
      )}
    </Offcanvas>
  );
};

export default UserDetail;
