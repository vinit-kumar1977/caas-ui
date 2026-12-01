export const invitationFormFields = [
  {
    name: "email",
    label: "Email Address",
    type: "email",
    placeholder: "e.g., john@company.com",
    required: true,
    colSpan: "col-span-12",
  },
  {
    name: "roleId",
    label: "Select Role",
    type: "select",
    placeholder: "Select Role",
    required: true,
    options: [],
    colSpan: "col-span-12",
  },
  {
    name: "companyIds",
    label: "Select Company (optional)",
    type: "select",
    placeholder: "Select Company",
    required: false,
    options: [],
    isMulti: true,
    colSpan: "col-span-12",
  },
];
