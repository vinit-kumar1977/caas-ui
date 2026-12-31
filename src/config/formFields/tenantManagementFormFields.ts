export const tenantManagementStatusOptions = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
  { label: "Suspended", value: "suspended" },
  { label: "Archived", value: "archived" },
];

export const tenantManagementCreateFormFields = [
  {
    name: "code",
    label: "Tenant code",
    type: "text",
    placeholder: "ACME",
    required: true,
    uppercase: true,
    validations: { minLength: 2, maxLength: 30 },
    colSpan: "col-span-12",
  },
  {
    name: "name",
    label: "Tenant name",
    type: "text",
    placeholder: "Acme Corporation",
    required: true,
    validations: { minLength: 2, maxLength: 100 },
    colSpan: "col-span-12",
  },
  {
    name: "subDomain",
    label: "Subdomain",
    type: "text",
    placeholder: "acme",
    required: true,
    validations: { minLength: 1, maxLength: 30 },
    colSpan: "col-span-12",
  },
  {
    name: "status",
    label: "Status",
    type: "select",
    required: true,
    options: tenantManagementStatusOptions,
    colSpan: "col-span-12",
  },
  {
    name: "settings",
    label: "Tenant settings",
    type: "key-value",
    required: false,
    colSpan: "col-span-12",
  },
];

export const tenantManagementUpdateFormFields =
  tenantManagementCreateFormFields.map((field) =>
    field.name === "code"
      ? { ...field, readOnly: true, required: false }
      : field,
  );

export const tenantManagementReadOnlyFormFields =
  tenantManagementCreateFormFields.map((field) => ({
    ...field,
    readOnly: true,
    required: false,
  }));
