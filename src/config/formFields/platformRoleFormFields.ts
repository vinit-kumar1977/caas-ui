export const roleStatusOptions = [
    { label: "Active", value: "active" },
    { label: "Inactive", value: "inactive" },
];

export const roleFormFields = [
    {
        name: "name",
        label: "Role Name",
        type: "text",
        placeholder: "e.g., Editor",
        required: true,
        colSpan: "col-span-12",
    },
    {
        name: "status",
        label: "Status",
        type: "select",
        placeholder: "Select Status",
        required: true,
        options: roleStatusOptions,
    },
];