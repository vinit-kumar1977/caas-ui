// Shared constants for the email configuration screen.
// Values must match the auth service enums (EmailConfigurationEntityType, EmailConfigurationEvent, ConditionOperator).

export const ENTITY_TYPES = ["record", "module", "form", "field"];

export const entityTypeOptions = [
  { label: "Record (a row saved in a form)", value: "record" },
  { label: "Module (module itself)", value: "module" },
  { label: "Form (form definition)", value: "form" },
  { label: "Field (field definition)", value: "field" },
];

export const EVENTS = [
  "create",
  "update",
  "delete",
  "field_change",
  "approval_submitted",
  "approval_stage_assigned",
  "approval_stage_approved",
  "approval_returned",
  "approval_completed",
  "approval_rejected",
  "approval_cancelled",
];

export const eventOptions = [
  { label: "Create", value: "create" },
  { label: "Update", value: "update" },
  { label: "Delete", value: "delete" },
  { label: "Field change", value: "field_change" },
  { label: "Approval: request submitted (to initiator)", value: "approval_submitted" },
  { label: "Approval: reached a stage (to stage approvers)", value: "approval_stage_assigned" },
  { label: "Approval: stage approved (to initiator)", value: "approval_stage_approved" },
  { label: "Approval: returned to previous stage (to initiator)", value: "approval_returned" },
  { label: "Approval: fully approved (to initiator)", value: "approval_completed" },
  { label: "Approval: rejected (to initiator)", value: "approval_rejected" },
  { label: "Approval: cancelled (to initiator + pending approvers)", value: "approval_cancelled" },
];

// "none" = no operator selected (any change on the watched field)
export const NO_OPERATOR = "none";

export const operatorOptions = [
  { label: "Any change (no condition)", value: NO_OPERATOR },
  { label: "Equals", value: "equals" },
  { label: "Not equals", value: "not_equals" },
  { label: "Greater than", value: "greater_than" },
  { label: "Less than", value: "less_than" },
  { label: "Greater than or equal", value: "greater_than_equal" },
  { label: "Less than or equal", value: "less_than_equal" },
  { label: "In (comma separated)", value: "in" },
  { label: "Not in (comma separated)", value: "not_in" },
  { label: "Contains", value: "contains" },
  { label: "Starts with", value: "starts_with" },
  { label: "Ends with", value: "ends_with" },
  { label: "Between (min, max)", value: "between" },
  { label: "Is empty", value: "is_empty" },
  { label: "Is not empty", value: "is_not_empty" },
];

export const OPERATORS = operatorOptions.map((o) => o.value).filter((v) => v !== NO_OPERATOR);
export const NO_VALUE_OPERATORS = ["is_empty", "is_not_empty"];
export const LIST_OPERATORS = ["in", "not_in", "between"];

export const logicOptions = [
  { label: "All rules must match (AND)", value: "AND" },
  { label: "Any rule can match (OR)", value: "OR" },
];

export const statusOptions = [
  { label: "Active", value: "true" },
  { label: "Inactive", value: "false" },
];

export const moduleTypeOptions = [
  { label: "Static", value: "static" },
  { label: "Dynamic", value: "dynamic" },
];

// Attribute names that can be watched for module / form / field definition events
export const ENTITY_ATTRIBUTE_OPTIONS = {
  module: [
    { label: "Name", value: "name" },
    { label: "Slug", value: "slug" },
    { label: "Description", value: "description" },
    { label: "Status", value: "status" },
    { label: "Icon", value: "icon" },
    { label: "Color", value: "colorHex" },
  ],
  form: [
    { label: "Name", value: "name" },
    { label: "Display name", value: "displayName" },
    { label: "Slug", value: "slug" },
    { label: "Description", value: "description" },
    { label: "Status", value: "status" },
    { label: "Form type", value: "formType" },
    { label: "Storage type", value: "storageType" },
    { label: "Sort order", value: "sortOrder" },
  ],
  field: [
    { label: "Display name", value: "displayName" },
    { label: "Field type", value: "fieldType" },
    { label: "Description", value: "description" },
    { label: "Placeholder", value: "placeholder" },
    { label: "Required", value: "isRequired" },
    { label: "Unique", value: "isUnique" },
    { label: "Searchable", value: "isSearchable" },
    { label: "Filterable", value: "isFilterable" },
    { label: "Read only", value: "isReadonly" },
    { label: "Hidden", value: "isHidden" },
    { label: "Display order", value: "displayOrder" },
    { label: "Status", value: "status" },
  ],
};

export const ALL_MODULES = "*";

export const CREATE_DEFAULTS = {
  entityType: "record",
  isActive: "true",
  conditionLogic: "AND",
  recipientEmails: [],
  recipientUserIds: [],
  recipientRoleIds: [],
  recipientGroupIds: [],
  recipientFields: [],
};
