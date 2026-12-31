export const userManagementStatusOptions = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
  { label: "Suspended", value: "suspended" },
  { label: "Pending", value: "pending" },
  { label: "Locked", value: "locked" },
];

export const userManagementFormFields = [
  {
    name: "name",
    label: "Full name",
    type: "text",
    required: true,
    placeholder: "Enter the user's name",
    colSpan: "col-span-12",
  },
  {
    name: "email",
    label: "Email",
    type: "email",
    required: true,
    placeholder: "name@example.com",
    colSpan: "col-span-12",
  },
  {
    name: "password",
    label: "Temporary password",
    type: "password",
    required: true,
    placeholder: "At least 12 characters",
    colSpan: "col-span-12",
  },
  {
    name: "phoneNumber",
    label: "Phone number",
    type: "text",
    required: false,
    placeholder: "+14155552671",
    colSpan: "col-span-12",
  },
  {
    name: "profile",
    label: "Profile URL",
    type: "text",
    required: false,
    placeholder: "https://example.com/profile.png",
    colSpan: "col-span-12",
  },
  {
    name: "status",
    label: "Status",
    type: "select",
    required: true,
    options: userManagementStatusOptions,
    colSpan: "col-span-12",
  },
];

export const userManagementUpdateFormFields = userManagementFormFields
  .filter((field) => field.name !== "password")
  .map((field) => field.name === "email"
    ? { ...field, disabled: true, readOnly: true }
    : field);
