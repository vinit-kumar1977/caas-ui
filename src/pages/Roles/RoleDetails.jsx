import Offcanvas from "@/components/common/Offcanvas";
import {TextField} from "@/components/common/ReadOnlyFields";
import { roleFormFields } from "@/config/formFields/access-management/roleFormFields";
import { useFetch } from "@/hooks/api";

const RoleDetails = ({ isOpen, onClose, id }) => {
    const {
        data: fetchResponse,
        isLoading: isFetching,
    } = useFetch(
        "roles",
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
        const fieldValue = fetchedData?.[config.name];
        const field = {
            name: config.name,
            value: fieldValue ?? "",
        };

        switch (config.type) {
            case "text":
                return <TextField config={config} field={field} />;
            default:
                return <TextField config={config} field={field} />;
        }
    };


return (
    <Offcanvas
        open={isOpen}
        onClose={onClose}
        title={fetchedData?.name || "Role Details"}
        width="30%"
        loading={isFetching}
        audit={{
            createdAt: fetchedData?.createdAt,
            updatedAt: fetchedData?.updatedAt,
        }}
    >
        <div className="grid grid-cols-12 gap-x-2 gap-y-5 p-1">
            {roleFormFields.map((config) => (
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

export default RoleDetails;