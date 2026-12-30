export const roleStatusOptions = [
  { label: "Draft", value: "draft" },
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

export const roleWorkflowStatusOptions = [
  ...roleStatusOptions,
  { label: "Draft", value: "draft" },
  { label: "Rejected", value: "rejected" },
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
];