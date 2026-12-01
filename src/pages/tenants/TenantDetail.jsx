import Offcanvas from "@/components/common/Offcanvas";
import {
    TextField,
    EmailField,
    PhoneField,
    NumberField,
    TextareaField,
    CheckboxField,
    RadioField,
} from "@/components/common/ReadOnlyFields";
import { tenantFormFields } from "@/config/formFields/core-module/tenantFormFields";
import { useFetch } from "@/hooks/api";

const TenantDetail = ({ isOpen, onClose, id }) => {
    const {
        data: fetchResponse,
        isLoading: isFetching,
    } = useFetch(
        "tenants",
        id,
        {},
        {
            enabled: Boolean(id) && isOpen,
            staleTime: 0,
            refetchOnMount: "always",
        }
    );

    const fetchedData = fetchResponse?.data?.detail ?? null;

    const renderField = (config) => {
        const fieldValue =
            config.name === "productIds"
                ? fetchedData?.products ?? []
                : fetchedData?.[config.name];

        const field = {
            name: config.name,
            value: fieldValue ?? "",
        };

        switch (config.type) {
            case "text":
                return <TextField config={config} field={field} />;

            case "email":
                return <EmailField config={config} field={field} />;

            case "phone":
                return <PhoneField config={config} field={field} />;

            case "number":
            case "decimal":
                return <NumberField config={config} field={field} />;

            case "textarea":
                return <TextareaField config={config} field={field} />;

            case "select": {
                if (config.isMulti) {
                    const selectedProducts = Array.isArray(fieldValue)
                        ? fieldValue
                        : [];

                    const options = selectedProducts.map((product) => ({
                        label: product.name,
                        value: product.id,
                    }));

                    return (
                        <CheckboxField
                            config={{
                                ...config,
                                options,
                            }}
                            field={{
                                name: config.name,
                                value: selectedProducts.map((product) => product.id),
                            }}
                        />
                    );
                }
                return (
                    <RadioField
                        config={config}
                        field={{
                            name: config.name,
                            value: fetchedData?.[config.name] ?? "",
                        }}
                    />
                );
            }

            default:
                return <TextField config={config} field={field} />;
        }
    };


return (
    <Offcanvas
        open={isOpen}
        onClose={onClose}
        title={fetchedData?.name || "Tenant Detail"}
        subtitle={fetchedData?.email || "-"}
        width="75%"
        loading={isFetching}
        audit={{
            createdAt: fetchedData?.createdAt,
            updatedAt: fetchedData?.updatedAt,
        }}
    >
        <div className="grid grid-cols-12 gap-x-2 gap-y-5 p-1">
            {tenantFormFields.map((config) => (
                <div
                    key={config.name}
                    className={config.colSpan || "col-span-12 sm:col-span-6"}
                >
                    {renderField(config)}
                </div>
            ))}
        </div>
    </Offcanvas>
);
};

export default TenantDetail;