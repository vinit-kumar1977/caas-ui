import { z } from "zod";
import { parseRules } from "../emailConfigurationPayload";
import { ENTITY_TYPES, EVENTS, NO_OPERATOR, NO_VALUE_OPERATORS, OPERATORS } from "../constants";

const optionalText = z.string().max(255, "Maximum 255 characters allowed").optional().nullable().or(z.literal(""));
const stringList = z.array(z.string()).optional().nullable();

export const emailConfigurationSchema = z
  .object({
    tenantId: z.string().nullable().optional(),

    moduleType: z.enum(["static", "dynamic"], { required_error: "Module type is required" }),

    // what the rule is about; static modules always use "record"
    entityType: z.enum(ENTITY_TYPES).optional().default("record"),

    moduleId: z
      .string({ required_error: "Module ID is required" })
      .min(1, "Module ID cannot be empty")
      .max(255, "Maximum 255 characters allowed"),

    formType: z.enum(["static", "dynamic"], { required_error: "Form type is required" }),

    formId: optionalText,

    event: z.enum(EVENTS, { required_error: "Event is required" }),

    // field_change / condition on one field
    fieldId: optionalText,
    eventOperator: z.string().optional().nullable().or(z.literal("")),
    conditionValue: z.string().optional().nullable().or(z.literal("")),

    // advanced: several rules
    conditionRules: z.string().optional().nullable().or(z.literal("")),
    conditionLogic: z.enum(["AND", "OR"]).optional(),

    // recipients (merged and de-duplicated by the server)
    recipientEmails: z.array(z.string().email("Enter a valid email address")).optional().nullable(),
    recipientUserIds: stringList,
    recipientRoleIds: stringList,
    recipientGroupIds: stringList,
    recipientFields: stringList,

    templateKey: z.string({ required_error: "Template key is required" }).min(1, "Template key cannot be empty"),

    // isActive: z.boolean().or(z.string().transform((val) => val === "true")),
  })
  .superRefine((v, ctx) => {
    const add = (path, message) => ctx.addIssue({ code: z.ZodIssueCode.custom, path: [path], message });

    const operator = v.eventOperator && v.eventOperator !== NO_OPERATOR ? v.eventOperator : null;

    if (v.event === "field_change" && !v.fieldId) add("fieldId", "Select the field to watch");
    if (operator && !v.fieldId) add("fieldId", "Select the field this condition applies to");
    if (operator && !OPERATORS.includes(operator)) add("eventOperator", "Invalid operator");
    if (operator && !NO_VALUE_OPERATORS.includes(operator) && !String(v.conditionValue ?? "").trim()) {
      add("conditionValue", "Value is required for this operator");
    }

    if (v.conditionRules && String(v.conditionRules).trim()) {
      try {
        const rules = parseRules(v.conditionRules);
        if (!rules) {
          add("conditionRules", "Rules must be a JSON array");
        } else {
          const bad = rules.findIndex(
            (r) => !r || typeof r !== "object" || !r.fieldId || !OPERATORS.includes(r.operator),
          );
          if (bad !== -1) add("conditionRules", `Rule ${bad + 1} needs a fieldId and a valid operator`);
        }
      } catch {
        add("conditionRules", "Invalid JSON");
      }
    }

    // module / form / field events have no "data.email" to fall back to
    const entityType = v.moduleType === "dynamic" ? v.entityType : "record";
    const hasRecipient = [v.recipientEmails, v.recipientUserIds, v.recipientRoleIds, v.recipientGroupIds, v.recipientFields].some(
      (list) => Array.isArray(list) && list.length > 0,
    );
    if (entityType !== "record" && !hasRecipient) {
      add("recipientEmails", "Add at least one recipient (email, user, role, group or data field)");
    }
  });

export default emailConfigurationSchema;
