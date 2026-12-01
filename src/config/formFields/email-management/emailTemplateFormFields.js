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
    colSpan: "col-span-12 md:col-span-6",
  },

  {
    name: "tenantId",
    label: "Tenant",
    type: "select",
    placeholder: "Select tenant",
    required: true,
    options: [],
    showIf: isTenantTemplate,
  },

  {
    name: "templateKey",
    label: "Template Key",
    type: "text",
    placeholder: "e.g., welcome_email",
    required: true,
    colSpan: "col-span-12 md:col-span-6",
  },

  {
    name: "name",
    label: "Template Name",
    type: "text",
    placeholder: "Enter template name",
    required: true,
    colSpan: "col-span-12 md:col-span-6",
  },

  {
    name: "subject",
    label: "Subject",
    type: "text",
    placeholder: "Enter email subject",
    required: true,
    colSpan: "col-span-12 md:col-span-6",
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
  },

  {
    name: "body",
    label: "Content (HTML)",
    type: "textarea",
    rows: 18,
    placeholder: "Paste or edit the email HTML here. Use Preview to see how it looks.",
    required: true,
  },
];
