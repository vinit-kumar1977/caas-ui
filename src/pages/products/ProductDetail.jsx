import Offcanvas from "@/components/common/Offcanvas";
import {
    TextField,
    TextareaField,
    RadioField,
} from "@/components/common/ReadOnlyFields";
import { productFormFields } from "@/config/formFields/core-module/productFormFields";
import { useFetch } from "@/hooks/api";

const ProductDetail = ({ isOpen, onClose, id }) => {
    const {
        data: fetchResponse,
        isLoading: isFetching,
    } = useFetch(
        "products",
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

            case "textarea":
                return <TextareaField config={config} field={field} />;

            case "select": {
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
        }
    };

    return (
        <Offcanvas
            open={isOpen}
            onClose={onClose}
            title={fetchedData?.name || "Product Detail"}
            subtitle={fetchedData?.code || "-"}
            width="50%"
            loading = {isFetching}
            audit={{
                createdAt: fetchedData?.createdAt,
                updatedAt: fetchedData?.updatedAt,
            }}
        >
            <div className="grid grid-cols-12 gap-x-2 gap-y-5 p-1">
                {productFormFields.map((config) => (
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

export default ProductDetail;