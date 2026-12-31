export const platformPermissionStatusOptions = [
    { label: "Active", value: "active" },
    { label: "Inactive", value: "inactive" },
    { label: "Archived", value: "archived" },
];

export const platformPermissionFormFields = [
    {
        name: "code",
        label: "Permission code",
        type: "text",
        placeholder: "e.g. users.read",
        colSpan: "col-span-12",
        required: true,
        validations: { minLength: 5, maxLength: 200, pattern: "^[a-z][a-z0-9_-]{1,99}\\.[a-z][a-z0-9_-]{1,99}$" },
        description: "Must exactly match Resource.Action (for example, users.read).",
    },
    {
        name: "name",
        label: "Permission name",
        type: "text",
        placeholder: "e.g. Read users",
        colSpan: "col-span-12",
        required: true,
        validations: { minLength: 2, maxLength: 150 },
    },
    {
        name: "resource",
        label: "Resource",
        type: "text",
        placeholder: "e.g. users",
        colSpan: "col-span-12",
        required: true,
        validations: { minLength: 2, maxLength: 100, pattern: "^[a-z][a-z0-9_-]{1,99}$" },
    },
    {
        name: "action",
        label: "Action",
        type: "text",
        placeholder: "e.g. read",
        colSpan: "col-span-12",
        required: true,
        validations: { minLength: 2, maxLength: 100, pattern: "^[a-z][a-z0-9_-]{1,99}$" },
    },
    {
        name: "status",
        label: "Status",
        type: "select",
        required: true,
        options: platformPermissionStatusOptions,
      colSpan: "col-span-12",
    },
    {
        name: "isSystem",
        label: "System permission",
        type: "checkbox",
        required: false,
        colSpan: "col-span-12",
        defaultValue: false,
    },
    {
        name: "description",
        label: "Description",
        type: "textarea",
        placeholder: "Describe this permission",
        colSpan: "col-span-12",
        required: false,
        validations: { maxLength: 2000 },
    },
];

export const platformPermissionCreateFormFields = platformPermissionFormFields;
export const platformPermissionUpdateFormFields =
    platformPermissionFormFields.map((field) =>
        ["code", "resource", "action", "isSystem"].includes(field.name)
            ? { ...field, readOnly: true, required: false }
            : field,
    );
export const platformPermissionReadOnlyFormFields =
    platformPermissionFormFields.map((field) => ({
        ...field,
        readOnly: true,
        required: false,
    }));
