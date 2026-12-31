export const productStatusOptions = [
  { label: "Draft", value: "draft" },
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
  { label: "Suspended", value: "suspended" },
  { label: "Archived", value: "archived" },
];

export const productFormFields = [
  {
    name: "name",
    label: "Product name",
    type: "text",
    placeholder: "Enter product name",
    required: true,
    validations: { minLength: 3, maxLength: 100 },
    colSpan: "col-span-12",
  },
  {
    name: "code",
    label: "Product code",
    type: "text",
    placeholder: "e.g. erp_solutions",
    required: true,
    validations: { minLength: 3, maxLength: 30, pattern: "^[a-z][a-z0-9_]{2,29}$" },
    colSpan: "col-span-12",
  },
  {
    name: "subDomain",
    label: "Subdomain",
    type: "text",
    placeholder: "e.g. erp",
    required: true,
    validations: { minLength: 3, maxLength: 50, pattern: "^[a-z0-9](?:[a-z0-9-]{1,48}[a-z0-9])$" },
    colSpan: "col-span-12",
  },
  {
    name: "status",
    label: "Status",
    type: "select",
    required: true,
    options: productStatusOptions,
    colSpan: "col-span-12",
  },
  {
    name: "isPublic",
    label: "Public product",
    type: "checkbox",
    required: false,
    colSpan: "col-span-12",
  },
  {
    name: "description",
    label: "Description",
    type: "textarea",
    placeholder: "Describe this product",
    required: false,
    validations: { maxLength: 5000 },
    colSpan: "col-span-12",
  },
  {
    name: "logo",
    label: "Logo URL or path",
    type: "text",
    placeholder: "Enter a logo URL or path",
    required: false,
    validations: { maxLength: 255 },
    colSpan: "col-span-12",
  },
  {
    name: "settings",
    label: "Product settings",
    type: "key-value",
    required: false,
    colSpan: "col-span-12",
  },
];

export const productCreateFormFields = productFormFields;
export const productUpdateFormFields = productFormFields.map((field) =>
  ["code", "subDomain"].includes(field.name)
    ? { ...field, readOnly: true, required: false }
    : field,
);
export const productReadOnlyFormFields = productFormFields.map((field) => ({
  ...field,
  readOnly: true,
  required: false,
}));
