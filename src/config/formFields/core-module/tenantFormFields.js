export const tenantStatusOptions = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
  { label: "Pending", value: "pending" },
  { label: "Suspended", value: "suspended" },
  { label: "Blocked", value: "blocked" },
]
 
export const tenantFormFields = [
  {
    name: "productIds",
    label: "Select Product",
    type: "select",
    placeholder: "Select a product",
    required: true,
    options: [],
    isMulti: true,
  },
  {
    name: "name",
    label: "Tenant Name",
    type: "text",
    placeholder: "e.g., Acme Corp",
    required: true,
  },
  {
    name: "email",
    label: "Email",
    type: "email",
    placeholder: "admin@acme.com",
    required: true,
  },
  {
    name: "phone",
    label: "Phone Number",
    type: "text",
    placeholder: "Enter 10-digit phone number",
    required: false,
    digitsOnly: true,
    maxLength: 10,
  },
  {
    name: "subDomain",
    label: "Sub Domain",
    type: "text",
    placeholder: "e.g., acme",
    required: true,
  },
  {
    name: "status",
    label: "Status",
    type: "select",
    placeholder: "Select status",
    required: true,
    options: tenantStatusOptions,
  },
];