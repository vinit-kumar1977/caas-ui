import {
  ENTITY_ATTRIBUTE_OPTIONS,
  NO_OPERATOR,
  NO_VALUE_OPERATORS,
  entityTypeOptions,
  eventOptions as allEventOptions,
  logicOptions,
  moduleTypeOptions,
  operatorOptions,
  statusOptions,
} from "../constants";

export { moduleTypeOptions, statusOptions };
export const eventOptions = allEventOptions;

const isDynamic = (v) => v?.moduleType === "dynamic";
const entityOf = (v) => (isDynamic(v) ? v?.entityType || "record" : "record");

export const emailConfigurationFormFields = ({
  tenantOptions,
  isTenantLoading,
  tenantScrollProps,
  moduleOptions,
  formOptions,
  emailOptions,
  isEmailLoading,
  emailScrollProps = {},
  onModuleTypeChange,
  onFormTypeChange,
  onModuleIdChange,
  isModuleLoading,
  isFormLoading,
  selectedModuleType,
  moduleScrollProps = {},
  formScrollProps = {},

  // new
  selectedEntityType = "record",
  recordFieldOptions = [],
  isRecordFieldLoading = false,
  recordFieldScrollProps = {},
  userOptions = [],
  isUserLoading = false,
  userScrollProps = {},
  roleOptions = [],
  isRoleLoading = false,
  roleScrollProps = {},
  groupOptions = [],
  isGroupLoading = false,
  groupScrollProps = {},
}) => {
  let currentFormTypeOptions = moduleTypeOptions;
  if (selectedModuleType === "static") {
    currentFormTypeOptions = [{ label: "Static", value: "static" }];
  } else if (selectedModuleType === "dynamic") {
    currentFormTypeOptions = [{ label: "Dynamic", value: "dynamic" }];
  }

  // static modules only know create / update / delete
  const currentEventOptions =
    selectedModuleType === "static" ? allEventOptions.filter((o) => o.value !== "field_change") : allEventOptions;

  // field that can be watched: record -> keys of the selected form, others -> attributes of the definition
  const watchableFieldOptions =
    selectedEntityType === "record" ? recordFieldOptions : ENTITY_ATTRIBUTE_OPTIONS[selectedEntityType] || [];

  const needsFieldPicker = (v) => v?.event === "field_change" || (v?.eventOperator && v.eventOperator !== NO_OPERATOR);
  const needsValue = (v) =>
    v?.fieldId && v?.eventOperator && v.eventOperator !== NO_OPERATOR && !NO_VALUE_OPERATORS.includes(v.eventOperator);

  return [
    {
      name: "tenantId",
      label: "Tenant",
      type: "select",
      placeholder: "Select Tenant (Optional)",
      required: false,
      options: tenantOptions,
      isLoading: isTenantLoading,
      ...tenantScrollProps,
      colSpan: "col-span-12",
    },
    {
      name: "moduleType",
      label: "Module Type",
      type: "select",
      placeholder: "Select Module Type",
      required: true,
      options: moduleTypeOptions,
      onChange: onModuleTypeChange,
      colSpan: "col-span-12",
    },
    {
      name: "entityType",
      label: "Notify when this changes",
      type: "select",
      placeholder: "Select what changes",
      required: true,
      options: entityTypeOptions,
      showIf: isDynamic,
      colSpan: "col-span-12",
    },
    {
      name: "moduleId",
      label: "Module ID / Name",
      type: "select",
      placeholder: "Select Module",
      required: true,
      options: moduleOptions,
      isLoading: isModuleLoading,
      onChange: onModuleIdChange,
      ...moduleScrollProps,
      colSpan: "col-span-12",
    },
    {
      name: "formType",
      label: "Form Type",
      type: "select",
      placeholder: "Select Form Type",
      required: true,
      options: currentFormTypeOptions,
      onChange: onFormTypeChange,
      colSpan: "col-span-12",
    },
    {
      name: "formId",
      label: "Form ID / Name (empty = all forms)",
      type: "select",
      placeholder: "Select Form",
      required: false,
      options: formOptions,
      isLoading: isFormLoading,
      // a module event has no form
      showIf: (v) => entityOf(v) !== "module",
      ...formScrollProps,
      colSpan: "col-span-12",
    },
    {
      name: "event",
      label: "Event",
      type: "select",
      placeholder: "Select Event",
      required: true,
      options: currentEventOptions,
      colSpan: "col-span-12",
    },

    // ---- watch one field (field change) / condition on that field
    {
      name: "fieldId",
      label: selectedEntityType === "record" ? "Field to watch (select a form first)" : "Attribute to watch",
      type: "select",
      placeholder: "Select field",
      required: false,
      options: watchableFieldOptions,
      isLoading: selectedEntityType === "record" ? isRecordFieldLoading : false,
      showIf: needsFieldPicker,
      ...(selectedEntityType === "record" ? recordFieldScrollProps : {}),
      colSpan: "col-span-12",
    },
    {
      name: "eventOperator",
      label: "Send only when the new value",
      type: "select",
      placeholder: "Any change (no condition)",
      required: false,
      options: operatorOptions,
      showIf: (v) => !!v?.fieldId,
      colSpan: "col-span-12",
    },
    {
      name: "conditionValue",
      label: "Value (for in / not in / between use comma separated)",
      type: "text",
      placeholder: "e.g. published",
      required: false,
      showIf: needsValue,
      colSpan: "col-span-12",
    },

    // ---- recipients
    {
      name: "recipientEmails",
      label: "Recipient emails (type and press Enter)",
      type: "multi-tag",
      placeholder: "name@company.com",
      colSpan: "col-span-12",
    },
    {
      name: "recipientRoleIds",
      label: "Recipient roles",
      type: "select",
      isMulti: true,
      placeholder: "Select roles",
      options: roleOptions,
      isLoading: isRoleLoading,
      ...roleScrollProps,
      colSpan: "col-span-12",
    },
    {
      name: "recipientUserIds",
      label: "Recipient users",
      type: "select",
      isMulti: true,
      placeholder: "Select users",
      options: userOptions,
      isLoading: isUserLoading,
      ...userScrollProps,
      colSpan: "col-span-12",
    },
    {
      name: "recipientGroupIds",
      label: "Recipient user groups",
      type: "select",
      isMulti: true,
      placeholder: "Select groups",
      options: groupOptions,
      isLoading: isGroupLoading,
      ...groupScrollProps,
      colSpan: "col-span-12",
    },
    {
      name: "recipientFields",
      label: "Take recipients from data fields (e.g. email, createdBy)",
      type: "multi-tag",
      placeholder: "field key, press Enter",
      colSpan: "col-span-12",
    },

    // ---- advanced conditions
    {
      name: "conditionRules",
      label: 'Advanced rules (optional JSON, e.g. [{"fieldId":"amount","operator":"greater_than","value":1000}])',
      type: "textarea",
      placeholder: '[{"fieldId":"amount","operator":"greater_than","value":1000}]',
      colSpan: "col-span-12",
    },
    {
      name: "conditionLogic",
      label: "Rules logic",
      type: "select",
      options: logicOptions,
      showIf: (v) => !!String(v?.conditionRules ?? "").trim(),
      colSpan: "col-span-12",
    },

    {
      name: "templateKey",
      label: "Template Key",
      type: "select",
      placeholder: "Select Email Template",
      required: true,
      options: emailOptions,
      isLoading: isEmailLoading,
      ...emailScrollProps,
      colSpan: "col-span-12",
    },
    // {
    //   name: "isActive",
    //   label: "Status",
    //   type: "select",
    //   placeholder: "Select status",
    //   required: true,
    //   options: statusOptions,
    // },
  ];
};
