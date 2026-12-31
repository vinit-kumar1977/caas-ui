import { PERMISSION_MODULE_OPTIONS } from "@/config/permissionKeys";

export const staticModuleOptions = PERMISSION_MODULE_OPTIONS;

// ManagePermissionModal ke actionNames ke saath same list
export const permissionActionOptions = [
  { name: "list", label: "List" },
  { name: "read", label: "Read" },
  { name: "create", label: "Create" },
  { name: "update", label: "Update" },
  { name: "delete", label: "Delete" },
  { name: "search", label: "Search" },
  { name: "export", label: "Export" },
  { name: "import", label: "Import" },
  { name: "approve", label: "Approve" },
  { name: "reject", label: "Reject" },
  { name: "assign", label: "Assign" },
];

export const getPermissionFormFields = () => [
  {
    name: "moduleKey",
    label: "Module",
    type: "select",
    placeholder: "Search and select a module",
    required: true,
    options: staticModuleOptions,
    colSpan: "col-span-12",
  },
  {
    name: "name",
    label: "Permission Name",
    type: "text",
    placeholder: "e.g., Role-Permission Management",
    required: true,
    validations: { maxLength: 150 },
    colSpan: "col-span-12",
  },
  {
    name: "description",
    label: "Description",
    type: "textarea",
    placeholder: "Describe what this permission controls",
    validations: { maxLength: 255 },
    colSpan: "col-span-12",
  },
  ...permissionActionOptions.map(({ name, label }) => ({
    name: `actions.${name}`,
    label,
    type: "boolean",
    colSpan: "col-span-12",
  })),
  // {
  //   name: "status",
  //   label: "Status",
  //   type: "select",
  //   placeholder: "Select status",
  //   required: true,
  //   options: [
  //     { label: "Active", value: "active" },
  //     { label: "Inactive", value: "inactive" },
  //   ],
  // },
];