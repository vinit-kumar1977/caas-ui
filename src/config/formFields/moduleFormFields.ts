export const moduleStatusOptions = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
  { label: "Archived", value: "archived" },
];

export const moduleFormFields = [
  {
    name: "name",
    label: "Module name",
    type: "text",
    placeholder: "Enter module name",
    required: true,
    validations: { minLength: 2, maxLength: 150 },
    colSpan: "col-span-12",
  },
  {
    name: "code",
    label: "Code",
    type: "text",
    placeholder: "e.g. project_management",
    required: true,
    validations: { pattern: "^[a-z][a-z0-9_]{2,99}$", maxLength: 100 },
    colSpan: "col-span-12",
  },
  {
    name: "routeKey",
    label: "Route key",
    type: "text",
    placeholder: "e.g. /projects",
    required: true,
    validations: { pattern: "^[a-z/_-]{2,150}$", maxLength: 150 },
    colSpan: "col-span-12",
  },
  {
    name: "icon",
    label: "Icon key",
    type: "text",
    placeholder: "e.g. FolderKanban",
    required: false,
    validations: { pattern: "^[a-zA-Z0-9_-]{1,80}$", maxLength: 80 },
    colSpan: "col-span-12",
  },
  {
    name: "status",
    label: "Status",
    type: "select",
    required: true,
    options: moduleStatusOptions,
    colSpan: "col-span-12",
  },
  {
    name: "sortOrder",
    label: "Sort order",
    type: "number",
    required: true,
    validations: { min: 0, max: 1000000 },
    colSpan: "col-span-12",
  },
  {
    name: "description",
    label: "Description",
    type: "textarea",
    placeholder: "Describe this module",
    required: false,
    validations: { maxLength: 2000 },
    colSpan: "col-span-12",
  },
  {
    name: "settings",
    label: "Settings",
    type: "key-value",
    required: true,
    colSpan: "col-span-12",
  },
];

export const moduleCreateFormFields = moduleFormFields;
export const moduleUpdateFormFields = moduleFormFields;
export const moduleReadOnlyFormFields = moduleFormFields.map((field) => ({
  ...field,
  readOnly: true,
  required: false,
}));
