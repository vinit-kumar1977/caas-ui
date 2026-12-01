import { ALL_MODULES, LIST_OPERATORS, NO_OPERATOR, NO_VALUE_OPERATORS } from "./constants";

const csv = (raw) =>
  String(raw ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

const hasItems = (v) => Array.isArray(v) && v.length > 0;

export const parseRules = (raw) => {
  if (raw === undefined || raw === null || String(raw).trim() === "") return [];
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : null;
};

const cleanOperator = (op) => (op && op !== NO_OPERATOR ? op : null);

/**
 * Form values (flat, what the user sees) -> API body (nested, what auth service expects).
 */
export const buildPayload = (f) => {
  const isDynamic = f.moduleType === "dynamic";
  // static modules have no definition events, they always behave like before
  const entityType = isDynamic ? f.entityType || "record" : "record";

  const operator = cleanOperator(f.eventOperator);
  const watchesField = f.event === "field_change" || !!operator;
  const fieldId = watchesField && f.fieldId ? f.fieldId : null;
  const eventOperator = fieldId ? operator : null;

  const rules = parseRules(f.conditionRules) || [];

  const conditions = {};
  if (eventOperator && !NO_VALUE_OPERATORS.includes(eventOperator)) {
    conditions.value = LIST_OPERATORS.includes(eventOperator) ? csv(f.conditionValue) : String(f.conditionValue ?? "").trim();
  }
  if (rules.length) {
    conditions.logic = f.conditionLogic || "AND";
    conditions.rules = rules;
  }

  const recipients = {};
  if (hasItems(f.recipientEmails)) recipients.emails = f.recipientEmails.map((e) => e.trim().toLowerCase());
  if (hasItems(f.recipientUserIds)) recipients.userIds = f.recipientUserIds;
  if (hasItems(f.recipientRoleIds)) recipients.roleIds = f.recipientRoleIds;
  if (hasItems(f.recipientGroupIds)) recipients.groupIds = f.recipientGroupIds;
  if (hasItems(f.recipientFields)) recipients.fields = f.recipientFields;

  return {
    ...(f.tenantId ? { tenantId: f.tenantId } : {}),
    moduleType: f.moduleType,
    moduleId: f.moduleId,
    entityType,
    formType: f.formType,
    formId: entityType === "module" || f.moduleId === ALL_MODULES ? null : f.formId || null,
    event: f.event,
    fieldId,
    eventOperator,
    conditions: Object.keys(conditions).length ? conditions : null,
    recipients: Object.keys(recipients).length ? recipients : null,
    templateKey: f.templateKey,
    isActive: f.isActive === true || f.isActive === "true",
  };
};

/**
 * API detail -> flat form values (edit mode).
 */
export const toFormValues = (d) => {
  if (!d) return null;
  const c = d.conditions || {};
  const r = d.recipients || {};
  const value = c.value;

  return {
    tenantId: d.tenantId ?? null,
    moduleType: d.moduleType,
    entityType: d.entityType || "record",
    moduleId: d.moduleId,
    formType: d.formType,
    formId: d.formId ?? "",
    event: d.event,
    fieldId: d.fieldId ?? "",
    eventOperator: d.eventOperator || (d.fieldId ? NO_OPERATOR : undefined),
    conditionValue: value === undefined || value === null ? "" : Array.isArray(value) ? value.join(", ") : String(value),
    conditionRules: c.rules?.length ? JSON.stringify(c.rules, null, 2) : "",
    conditionLogic: c.logic || "AND",
    recipientEmails: r.emails ?? [],
    recipientUserIds: r.userIds ?? [],
    recipientRoleIds: r.roleIds ?? [],
    recipientGroupIds: r.groupIds ?? [],
    recipientFields: r.fields ?? [],
    templateKey: d.templateKey,
    isActive: d.isActive !== undefined ? String(d.isActive) : "false",
  };
};

// short text for the table
export const describeRecipients = (r) => {
  if (!r) return "Record email";
  const parts = [];
  if (r.emails?.length) parts.push(`${r.emails.length} email${r.emails.length > 1 ? "s" : ""}`);
  if (r.userIds?.length) parts.push(`${r.userIds.length} user${r.userIds.length > 1 ? "s" : ""}`);
  if (r.roleIds?.length) parts.push(`${r.roleIds.length} role${r.roleIds.length > 1 ? "s" : ""}`);
  if (r.groupIds?.length) parts.push(`${r.groupIds.length} group${r.groupIds.length > 1 ? "s" : ""}`);
  if (r.fields?.length) parts.push(`from ${r.fields.join(", ")}`);
  return parts.length ? parts.join(" · ") : "Record email";
};

export const describeTrigger = (row) => {
  if (!row.fieldId) return "";
  const op = row.eventOperator ? row.eventOperator.replace(/_/g, " ") : "changes";
  const v = row.conditions?.value;
  const val = v === undefined || v === null ? "" : Array.isArray(v) ? v.join(", ") : String(v);
  return `${row.fieldId} ${op}${val ? ` ${val}` : ""}`.trim();
};
