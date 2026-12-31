export const roleStatusOptions = [
    { label: "Active", value: "active" },
    { label: "Inactive", value: "inactive" },
    { label: "Archived", value: "archived" },
];

export const platformRoleFormFields = [
    {
        name: "code",
        label: "Role code",
        type: "text",
        colSpan: "col-span-12",
        placeholder: "e.g. support_agent",
        required: true,
    },
    {
        name: "name",
        label: "Role name",
        type: "text",
        colSpan: "col-span-12",
        placeholder: "e.g. Editor",
        required: true,
    },
    {
        name: "status",
        label: "Status",
        type: "select",
        required: true,
        colSpan: "col-span-12",
        options: roleStatusOptions,
    },
    {
        name: "description",
        label: "Description",
        type: "textarea",
        colSpan: "col-span-12",
        placeholder: "Describe this role",
        required: false,
    },
];

export const platformRoleCreateFormFields = platformRoleFormFields;
export const platformRoleUpdateFormFields = platformRoleFormFields.map((field) =>
    field.name === "code"
        ? { ...field, readOnly: true, required: false }
        : field,
);
export const platformRoleReadOnlyFormFields = platformRoleFormFields.map((field) => ({
    ...field,
    readOnly: true,
    required: false,
}));