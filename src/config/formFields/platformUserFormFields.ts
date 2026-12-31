export const platformUserStatusOptions = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
  { label: "Suspended", value: "suspended" },
  { label: "Pending", value: "pending" },
  { label: "Locked", value: "locked" },
];

export const platformUserCreateFormFields = [
  {
    name: "email",
    label: "Email",
    type: "email",
    placeholder: "admin@example.com",
    required: true,
    validations: { maxLength: 254 },
    colSpan: "col-span-12",
  },
  {
    name: "name",
    label: "Name",
    type: "text",
    placeholder: "Full name",
    required: true,
    validations: { minLength: 2, maxLength: 100 },
    colSpan: "col-span-12",
  },
  {
    name: "password",
    label: "Temporary password",
    type: "password",
    placeholder: "At least 12 characters",
    required: true,
    validations: { minLength: 12, maxLength: 128 },
    colSpan: "col-span-12",
  },
  {
    name: "phoneNumber",
    label: "Phone number",
    type: "text",
    placeholder: "+14155552671",
    required: false,
    validations: { maxLength: 16 },
    colSpan: "col-span-12",
  },
  {
    name: "profile",
    label: "Profile",
    type: "textarea",
    placeholder: "Optional profile URL or description",
    required: false,
    validations: { maxLength: 2048 },
    colSpan: "col-span-12",
  },
  {
    name: "status",
    label: "Status",
    type: "select",
    required: true,
    options: platformUserStatusOptions,
    colSpan: "col-span-12",
  },
];

export const platformUserUpdateFormFields = platformUserCreateFormFields
  .filter((field) => field.name !== "password")
  .map((field) =>
    field.name === "email"
      ? { ...field, readOnly: true, required: false }
      : field,
  );

export const platformUserReadOnlyFormFields = platformUserCreateFormFields
  .filter((field) => field.name !== "password")
  .map((field) => ({ ...field, readOnly: true, required: false }));
