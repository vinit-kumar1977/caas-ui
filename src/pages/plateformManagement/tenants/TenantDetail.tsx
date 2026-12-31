import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Offcanvas from "@/components/common/Offcanvas";
import { notify } from "@/components/Notify";
import { useFetch } from "@/hooks/api";
import { useAccess } from "@/hooks/useAccess";
import { getApiErrorMessage, getApiItem } from "../moduleFeatureResponse";
import { formatDateTime } from "@/hooks/dateTimeFormats";
import ManageTenantProducts from "./ManageTenantProducts";
import TenantReadOnlyField from "./TenantReadOnlyField";
import DynamicForm from "@/components/common/DynamicForm";
import { tenantManagementCreateSchema } from "@/config/schemas/tenantManagementSchemas";
import { tenantManagementReadOnlyFormFields } from "@/config/formFields/tenantManagementFormFields";

const TenantDetail = ({ isOpen, onClose, tenant: tenantRecord }) => {
  const [isManagingProducts, setIsManagingProducts] = useState(false);
  const { canModule, isSuperAdmin } = useAccess();
  const activeTenantId = useSelector((state) => state.auth?.activeTenantId);
  const activeProductId = useSelector((state) => state.auth?.productId);
  const tenantId = tenantRecord?.id;
  const hasActiveContext = Boolean(
    tenantId && tenantId === activeTenantId && activeProductId,
  );
  const {
    data: response,
    isLoading,
    error,
    isError,
  } = useFetch(
    "tenants",
    tenantId,
    {},
    { enabled: Boolean(isOpen && tenantId && hasActiveContext), staleTime: 0 },
  );

  useEffect(() => {
    if (isError && hasActiveContext)
      notify.error(getApiErrorMessage(error, "Failed to load tenant details"));
  }, [isError, error, hasActiveContext]);

  const tenant = getApiItem(response, "tenant") || tenantRecord;
  const canManageProducts =
    isSuperAdmin ||
    canModule("tenants", "manage") ||
    canModule("products", "manage");

  const closeDetail = () => {
    setIsManagingProducts(false);
    onClose();
  };

  return (
    <>
      <Offcanvas
        open={isOpen}
        onClose={closeDetail}
        title="Tenant details"
        width="40%"
        loading={isLoading}
      >
        {isOpen && tenant && (
          <section className="rounded-xl border border-border p-4">
            <DynamicForm
              key={`tenant-detail-${tenant.id}`}
              schema={tenantManagementCreateSchema}
              fields={tenantManagementReadOnlyFormFields}
              defaultValues={{
                code: tenant.code || "",
                name: tenant.name || "",
                subDomain: tenant.subDomain || "",
                status: tenant.status || "active",
                settings: tenant.settings || {},
              }}
              onSubmit={() => undefined}
              hideSubmit
            />
            <div className="mt-4 grid grid-cols-12 gap-3">
              <TenantReadOnlyField
                name="tenant-id"
                label="Tenant ID"
                value={tenant.id || "-"}
              />
              <TenantReadOnlyField
                name="tenant-created-at"
                label="Created at"
                value={tenant.createdAt ? formatDateTime(tenant.createdAt) : "-"}
              />
              <TenantReadOnlyField
                name="tenant-updated-at"
                label="Updated at"
                value={tenant.updatedAt ? formatDateTime(tenant.updatedAt) : "-"}
              />
            </div>
            <div className="col-span-12 rounded-lg border border-border p-4">
              <h3 className="text-sm font-semibold text-foreground">
                Product access
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Manage which active products are assigned to this tenant.
              </p>
              <button
                type="button"
                onClick={() => setIsManagingProducts(true)}
                disabled={
                  !hasActiveContext ||
                  tenant.status !== "active" ||
                  !canManageProducts
                }
                className="mt-3 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
              >
                Manage products
              </button>
              {!hasActiveContext && (
                <p className="mt-2 text-xs text-muted-foreground">
                  Select this tenant and an active product context before
                  managing assignments.
                </p>
              )}
            </div>
          </section>
        )}
      </Offcanvas>
      {isManagingProducts && tenant && (
        <ManageTenantProducts
          isOpen
          onClose={() => setIsManagingProducts(false)}
          tenant={tenant}
          canManage={canManageProducts}
          hasActiveContext={hasActiveContext}
        />
      )}
    </>
  );
};

export default TenantDetail;
