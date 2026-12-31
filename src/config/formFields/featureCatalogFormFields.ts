export const featureCatalogStatusOptions = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
  { label: "Archived", value: "archived" },
];

export const featureTypeOptions = [
  { label: "Access", value: "access" },
  { label: "Export", value: "export" },
  { label: "Import", value: "import" },
  { label: "Integration", value: "integration" },
  { label: "Automation", value: "automation" },
  { label: "Reporting", value: "reporting" },
  { label: "Storage", value: "storage" },
  { label: "Communication", value: "communication" },
  { label: "Security", value: "security" },
  { label: "Analytics", value: "analytics" },
  { label: "UI", value: "ui" },
  { label: "Other", value: "other" },
];

export const featureCatalogFormFields = [
  {
    name: "name",
    label: "Feature name",
    type: "text",
    placeholder: "Enter feature name",
    required: true,
    validations: { minLength: 2, maxLength: 150 },
    colSpan: "col-span-12",
  },
  {
    name: "featureType",
    label: "Feature type",
    type: "select",
    required: true,
    options: featureTypeOptions,
    colSpan: "col-span-12",
  },
  {
    name: "status",
    label: "Status",
    type: "select",
    required: true,
    options: featureCatalogStatusOptions,
    colSpan: "col-span-12",
  },
  {
    name: "isSystem",
    label: "System feature",
    type: "checkbox",
    required: false,
    colSpan: "col-span-12",
  },
  {
    name: "description",
    label: "Description",
    type: "textarea",
    placeholder: "Describe this feature",
    required: false,
    validations: { maxLength: 2000 },
    colSpan: "col-span-12",
  },
  {
    name: "features",
    label: "Feature configuration",
    type: "key-value",
    required: true,
    colSpan: "col-span-12",
  },
];

export const featureCatalogReadOnlyFormFields = featureCatalogFormFields.map(
  (field) => ({ ...field, readOnly: true, required: false }),
);
