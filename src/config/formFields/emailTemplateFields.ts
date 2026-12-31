export const templateTypeOptions = [
  { label: "Master", value: "master" },
  { label: "Tenant", value: "tenant" },
];

export const emailTemplateStatusOptions = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

const isTenantTemplate = (values) => values?.templateType === "tenant";

export const emailTemplateFormFields = [
  {
    name: "templateType",
    label: "Template Type",
    type: "select",
    placeholder: "Select the template type",
    required: true,
    options: templateTypeOptions,
    colSpan: "col-span-12",
  },

  {
    name: "tenantId",
    label: "Tenant",
    type: "select",
    placeholder: "Select tenant",
    required: true,
    options: [],
    showIf: isTenantTemplate,
    colSpan: "col-span-12",
  },

  {
    name: "templateKey",
    label: "Template Key",
    type: "text",
    placeholder: "e.g., welcome_email",
    required: true,
    colSpan: "col-span-12",
  },

  {
    name: "name",
    label: "Template Name",
    type: "text",
    placeholder: "Enter template name",
    required: true,
    colSpan: "col-span-12",
  },

  {
    name: "subject",
    label: "Subject",
    type: "text",
    placeholder: "Enter email subject",
    required: true,
    colSpan: "col-span-12",
  },

  // {
  //   name: "status",
  //   label: "Status",
  //   type: "select",
  //   placeholder: "Select the status",
  //   required: true,
  //   options: emailTemplateStatusOptions,
  // },

  {
    name: "isDefault",
    label: "Is Default",
    type: "checkbox",
    colSpan: "col-span-12",
  },

  {
    name: "body",
    label: "Content (HTML)",
    type: "textarea",
    rows: 18,
    placeholder: "Paste or edit the email HTML here. Use Preview to see how it looks.",
    required: true,
    colSpan: "col-span-12",
  },
];
