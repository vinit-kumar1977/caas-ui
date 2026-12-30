import { isFieldFilterSupported, isFieldSearchSupported } from "@/lib/fieldSearchFilter";

// Keys the backend field schemas accept (additionalProperties: false), so any
// extra UI-only value (targetFormId, roles, *ConfigButton, ...) is stripped
// instead of failing the whole request with "One or more fields are invalid."
const FIELD_PAYLOAD_KEYS = [
  "moduleId", "formId", "tabId", "sectionId",
  "displayName", "description", "placeholder", "fieldType",
  "isRequired", "isUnique", "isSearchable", "isFilterable", "isReadonly", "isHidden",
  "displayOrder", "defaultValue", "validations", "options",
  "visibilityRules", "config", "status", "metadata",
  "targetModuleId", "targetFieldId", "relationshipType", "displayFieldIds",
  "dependencies", "formulaConfig",
];

// sequenceConfig is accepted on create and on update (the API edits the field's existing sequence config).
export const sanitizeFieldPayload = (payload, { isEditMode = false } = {}) => {
  const allowed = [...FIELD_PAYLOAD_KEYS, "sequenceConfig"];
  const body = Object.fromEntries(
    Object.entries(payload).filter(([key, value]) => allowed.includes(key) && value !== undefined)
  );
  // optional parents: empty selection must be null, not "" (API expects a uuid or null)
  ["sectionId", "tabId"].forEach((key) => {
    if (body[key] === "") body[key] = null;
  });
  // the toggles are hidden for image / video / file ... fields; also clear a value left over
  // from a previously selected type so it is never saved for a type that cannot use it
  if (body.fieldType) {
    if (body.isSearchable && !isFieldSearchSupported(body.fieldType)) body.isSearchable = false;
    if (body.isFilterable && !isFieldFilterSupported(body.fieldType)) body.isFilterable = false;
  }
  return body;
};