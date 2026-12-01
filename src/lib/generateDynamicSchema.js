import { z } from "zod";
import { getCurrencyConfig, getPercentageConfig, getRatingConfig } from "@/lib/fieldFormat";
import { isValidEmail } from "@/lib/emailValidation";

const isEmpty = (value) =>
  value === undefined || value === null || value === "";
const hasLimit = (value) =>
  value !== undefined && value !== null && value !== "" && Number.isFinite(Number(value));

const isValidDate = (value) =>
  !Number.isNaN(new Date(value).getTime());

const applyTextRules = (
  schema,
  validations,
  displayName,
  required,
  customMessage
) => {
  let result = schema;

  if (required) {
    result = result.min(1, {
      message: customMessage || `${displayName} is required`,
    });
  }

  if (
    validations.minLength !== undefined &&
    validations.minLength !== ""
  ) {
    const minLength = Number(validations.minLength);

    if (Number.isFinite(minLength)) {
      result = result.min(minLength, {
        message:
          customMessage ||
          `Minimum ${minLength} characters required`,
      });
    }
  }

  if (
    validations.maxLength !== undefined &&
    validations.maxLength !== ""
  ) {
    const maxLength = Number(validations.maxLength);

    if (Number.isFinite(maxLength)) {
      result = result.max(maxLength, {
        message:
          customMessage ||
          `Maximum ${maxLength} characters allowed`,
      });
    }
  }

  if (validations.pattern) {
    try {
      result = result.regex(new RegExp(validations.pattern), {
        message: customMessage || "Invalid format",
      });
    } catch {
      result = result.regex(/$a/, {
        message:
          customMessage ||
          "The validation pattern for this field is invalid",
      });
    }
  }

  return result;
};

const applyObjectTextRules = (
  schema,
  validations,
  getText,
  customMessage,
  required
) => {
  let result = schema;

  const minLength =
    validations.minLength === ""
      ? undefined
      : Number(validations.minLength);

  const maxLength =
    validations.maxLength === ""
      ? undefined
      : Number(validations.maxLength);

  if (Number.isFinite(minLength)) {
    result = result.refine(
      (value) =>
        (!required && !getText(value)) ||
        getText(value).length >= minLength,
      {
        message:
          customMessage ||
          `Minimum ${minLength} characters required`,
      }
    );
  }

  if (Number.isFinite(maxLength)) {
    result = result.refine(
      (value) =>
        (!required && !getText(value)) ||
        getText(value).length <= maxLength,
      {
        message:
          customMessage ||
          `Maximum ${maxLength} characters allowed`,
      }
    );
  }

  if (validations.pattern) {
    try {
      const pattern = new RegExp(validations.pattern);

      result = result.refine(
        (value) =>
          (!required && !getText(value)) ||
          pattern.test(getText(value)),
        {
          message: customMessage || "Invalid format",
        }
      );
    } catch {
      result = result.refine(() => false, {
        message:
          customMessage ||
          "The validation pattern for this field is invalid",
      });
    }
  }

  return result;
};

export const generateDynamicSchema = (fields = []) => {
  const schemaShape = {};
  const conditional = [];

  fields.forEach((field) => {
    if (field.isHidden) return;

    const key = field.name || field.key;

    if (!key) return;

    const fieldType = field.type || field.fieldType;
    const validations = field.validations || {};

    const required = Boolean(
      validations.required ??
        field.required ??
        field.isRequired
    );

    const displayName =
      field.label ||
      field.displayName ||
      key;

    const customMessage = validations.message;

    let baseSchema;

    // ----------------------------------------
    // TEXT
    // ----------------------------------------

    if (
      ["text", "textarea", "rich-text", "phone"].includes(
        fieldType
      )
    ) {
      let stringSchema = z.string({
        required_error:
          customMessage || `${displayName} is required`,
        invalid_type_error:
          customMessage || "Invalid input",
      });

      stringSchema = applyTextRules(
        stringSchema,
        validations,
        displayName,
        required,
        customMessage
      );

      baseSchema = required
        ? stringSchema
        : stringSchema.optional().or(z.literal(""));
    }

    // ----------------------------------------
    // EMAIL
    // ----------------------------------------

    else if (fieldType === "email") {
      let emailSchema = z.string({
        required_error:
          customMessage || `${displayName} is required`,
        invalid_type_error:
          customMessage || "Invalid email",
      });

      if (required) {
        emailSchema = emailSchema.min(1, {
          message:
            customMessage || "This field is required",
        });
      }

      emailSchema = emailSchema
        .email({
          message:
            customMessage ||
            "Please enter a valid email address",
        })
        .refine((v) => !v || isValidEmail(v), {
          message:
            customMessage ||
            "Please enter a valid email address",
        });

      baseSchema = required
        ? emailSchema
        : emailSchema.optional().or(z.literal(""));
    }

    // ----------------------------------------
    // NUMBER
    // ----------------------------------------

    else if (
      ["number", "currency", "percentage", "rating", "counter"].includes(
        fieldType
      )
    ) {
      const toNumber = (value) => {
        if (value === "" || value === null || value === undefined) return undefined;
        if (typeof value === "string") return value.trim() === "" ? undefined : Number(value);
        if (fieldType === "rating" && value === 0) return undefined;
        return value;
      };
      let numberSchema = z.number({
        required_error: customMessage || `${displayName} is required`,
        invalid_type_error: customMessage || "Must be a valid number",
      });

      if (hasLimit(validations.min)) {
        numberSchema = numberSchema.min(
          Number(validations.min),
          {
            message:
              customMessage ||
              `Minimum value is ${validations.min}`,
          }
        );
      }

      if (hasLimit(validations.max)) {
        numberSchema = numberSchema.max(
          Number(validations.max),
          {
            message:
              customMessage ||
              `Maximum value is ${validations.max}`,
          }
        );
      }
      const decimalsOf = (n) => {
        const s = Math.abs(n).toString();
        if (s.includes("e-")) {
          const [base, exp] = s.split("e-");
          return Number(exp) + (base.split(".")[1]?.length ?? 0);
        }
        return s.split(".")[1]?.length ?? 0;
      };
      const maxDecimals = (places) =>
        numberSchema.refine((n) => decimalsOf(n) <= places, {
          message:
            customMessage ||
            (places === 0 ? "Must be a whole number" : `Maximum ${places} decimal place(s) allowed`),
        });

      if (fieldType === "percentage") {
        const p = getPercentageConfig(field);
        numberSchema = numberSchema
          .min(p.min, { message: customMessage || `Minimum value is ${p.min}%` })
          .max(p.max, { message: customMessage || `Maximum value is ${p.max}%` });
        numberSchema = maxDecimals(p.decimalPlaces);
      } else if (fieldType === "rating") {
        const r = getRatingConfig(field);
        const step = r.allowHalf && r.icon !== "number" ? 0.5 : 1;
        numberSchema = numberSchema
          .min(step, { message: customMessage || `Minimum rating is ${step}` })
          .max(r.max, { message: customMessage || `Maximum rating is ${r.max}` })
          .refine((n) => (n / step) % 1 === 0, {
            message: customMessage || (step === 0.5 ? "Use steps of 0.5" : "Must be a whole number"),
          });
      } else if (fieldType === "currency") {
        const c = getCurrencyConfig(field);
        if (!c.allowNegative) {
          numberSchema = numberSchema.min(0, { message: customMessage || "Negative amounts are not allowed" });
        }
        numberSchema = maxDecimals(c.decimalPlaces);
      }

      baseSchema = z.preprocess(
        toNumber,
        required ? numberSchema : numberSchema.optional()
      );
    }

    // ----------------------------------------
    // SELECT / RADIO / MULTI SELECT
    // ----------------------------------------

    else if (
      ["select", "radio", "multi-select"].includes(
        fieldType
      )
    ) {
      baseSchema = z.any({
        required_error:
          customMessage || "Please select an option",
      });

      if (required) {
        baseSchema = baseSchema.refine(
          (value) =>
            value !== undefined &&
            value !== null &&
            value !== "" &&
            (!Array.isArray(value) ||
              value.length > 0),
          {
            message:
              customMessage ||
              "Please select at least one option",
          }
        );
      }
    }

    // ----------------------------------------
    // DLIST (table CRUD): array of row objects
    // ----------------------------------------

    else if (fieldType === "dlist") {
      let rows = z.array(z.record(z.any()), {
        invalid_type_error: customMessage || "Invalid table data",
      });

      if (required) {
        rows = rows.min(1, customMessage || "Add at least one row");
      } else {
        rows = rows.optional();
      }

      // an empty table can be stored as null / "" / undefined: treat all of them as "no rows"
      baseSchema = z.preprocess(
        (value) => (value === null || value === undefined || value === "" ? [] : value),
        rows
      );
    }

    // ----------------------------------------
    // DEFAULT
    // ----------------------------------------

    else {
      baseSchema = z.any();

      if (required) {
        baseSchema = baseSchema.refine(
          (value) =>
            value !== undefined &&
            value !== null &&
            value !== "",
          {
            message:
              customMessage ||
              "This field is required",
          }
        );
      }
    }

    if (typeof field.showIf === "function") {
      conditional.push({ key, showIf: field.showIf, schema: baseSchema });
      schemaShape[key] = z.any();
    } else {
      schemaShape[key] = baseSchema;
    }
  });

  const objectSchema = z.object(schemaShape);
  if (!conditional.length) return objectSchema;

  return objectSchema.superRefine((values, ctx) => {
    conditional.forEach(({ key, showIf, schema }) => {
      if (!showIf(values)) return;
      const result = schema.safeParse(values[key]);
      if (!result.success) {
        result.error.issues.forEach((issue) =>
          ctx.addIssue({ ...issue, path: [key, ...(issue.path || [])] })
        );
      }
    });
  });
};