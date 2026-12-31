import { useEffect } from "react";
import { useSelector } from "react-redux";
import DynamicForm from "@/components/common/DynamicForm";
import Offcanvas from "@/components/common/Offcanvas";
import { notify } from "@/components/Notify";
import { formatDateTime } from "@/hooks/dateTimeFormats";
import {
  tenantManagementCreateFormFields,
  tenantManagementReadOnlyFormFields,
  tenantManagementUpdateFormFields,
} from "@/config/formFields/tenantManagementFormFields";
import {
  tenantManagementCreateSchema,
  tenantManagementUpdateSchema,
} from "@/config/schemas/tenantManagementSchemas";
import { useCreate, useFetch, useUpdate } from "@/hooks/api";
import { getApiErrorMessage, getApiItem } from "../moduleFeatureResponse";
import TenantReadOnlyField from "./TenantReadOnlyField";

const ManageTenant = ({ isOpen, onClose, tenant: tenantTarget }) => {
  const tenantId = tenantTarget?.mode === "create" ? null : tenantTarget?.id;
  const isEditMode = Boolean(tenantId);
  const activeTenantId = useSelector((state) => state.auth?.activeTenantId);
  const activeProductId = useSelector((state) => state.auth?.productId);
  const canUpdateTenant = Boolean(
    isEditMode &&
      tenantTarget?.status === "active" &&
      tenantId === activeTenantId &&
      activeProductId,
  );
  const {
    data: response,
    isLoading: isFetching,
    error,
    isError,
  } = useFetch(
    "tenants",
    tenantId,
    {},
    { enabled: Boolean(isOpen && canUpdateTenant), staleTime: 0 },
  );

  useEffect(() => {
    if (isError && canUpdateTenant)
      notify.error(getApiErrorMessage(error, "Failed to load tenant"));
  }, [isError, error, canUpdateTenant]);

  const tenant = isEditMode
    ? getApiItem(response, "tenant") || tenantTarget
    : null;
  const fields = !isEditMode
    ? tenantManagementCreateFormFields
    : canUpdateTenant
      ? tenantManagementUpdateFormFields
      : tenantManagementReadOnlyFormFields;
  const { mutate: createTenant, isPending: isCreating } = useCreate(
    "/tenants",
    "tenants",
    "Tenant",
  );
  const { mutate: updateTenant, isPending: isUpdating } = useUpdate({
    endpoint: `/tenants/${tenantId}`,
    queryKey: "tenants",
    moduleName: "Tenant",
  });
  const isPending = isCreating || isUpdating;

  const handleSubmit = (formData) => {
    if (isEditMode && !canUpdateTenant) {
      notify.error("Select this active tenant and a product context before editing.");
      return;
    }
    const options = { onSuccess: onClose };
    if (isEditMode) {
      const updateData = { ...formData };
      delete updateData.code;
      updateTenant({ body: updateData }, options);
    } else createTenant({ body: formData }, options);
  };

  const defaultValues = tenant
    ? {
        code: tenant.code || "",
        name: tenant.name || "",
        subDomain: tenant.subDomain || "",
        status: tenant.status || "active",
        settings: tenant.settings || {},
      }
    : { code: "", name: "", subDomain: "", status: "active", settings: {} };

  return (
    <Offcanvas
      open={isOpen}
      onClose={onClose}
      title={isEditMode ? "Edit tenant" : "Create tenant"}
      subtitle={
        isEditMode
          ? "Tenant code is read-only."
          : "Create a tenant using the backend tenant schema."
      }
      loading={Boolean(isEditMode && isFetching)}
      width="40%"
    >
      {isOpen && (!isEditMode || tenant) && (
        <>
          {isEditMode && !canUpdateTenant && (
            <p
              role="alert"
              className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-sm text-amber-700 dark:text-amber-300"
            >
              To edit this tenant, select it as the active tenant and select an
              active product context.
            </p>
          )}
          {isEditMode && tenant && (
            <div className="mb-5 grid grid-cols-12 gap-3">
              <TenantReadOnlyField
                name="tenant-id"
                label="Tenant ID"
                value={tenant.id || "-"}
              />
              <TenantReadOnlyField
                name="tenant-created-at"
                label="Created at"
                value={
                  tenant.createdAt ? formatDateTime(tenant.createdAt) : "-"
                }
              />
              <TenantReadOnlyField
                name="tenant-updated-at"
                label="Updated at"
                value={
                  tenant.updatedAt ? formatDateTime(tenant.updatedAt) : "-"
                }
              />
            </div>
          )}
          {(!isEditMode || tenant) && (
            <DynamicForm
              key={tenantId || "new-tenant"}
              schema={
                isEditMode
                  ? tenantManagementUpdateSchema
                  : tenantManagementCreateSchema
              }
              fields={fields}
              defaultValues={defaultValues}
              onSubmit={handleSubmit}
              submitText={isEditMode ? "Save changes" : "Create tenant"}
              isPending={isPending}
              hideSubmit={isEditMode && !canUpdateTenant}
            />
          )}
        </>
      )}
    </Offcanvas>
  );
};

export default ManageTenant;
